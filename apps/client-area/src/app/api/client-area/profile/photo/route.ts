import { NextResponse } from "next/server";

import {
  protectSameOriginBrowserApiRoute,
  withApiProtectionHeaders,
} from "@/lib/api-protection";
import { getActiveSgbSession, rotateToken } from "@/lib/client-area-auth";
import { SGB_FLAVOR } from "@/lib/env";
import { describeError } from "@/lib/safe-log";
import { callSgbApiRaw, SgbApiError } from "@/lib/sgb-api/client";
import { buildSgbDeviceHeaders } from "@/lib/sgb-api/device";
import { getOrCreateSgbDeviceUuid } from "@/lib/sgb-session";
import { primaryAccountId } from "@/types/account-summary";

const NO_STORE = { cacheControl: "private, no-store, max-age=0" };
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/i;

function json(body: unknown, status = 200) {
  return withApiProtectionHeaders(NextResponse.json(body, { status }), NO_STORE);
}

/**
 * GET /api/client-area/profile/photo
 *
 * BFF proxy for the authenticated customer's profile photo. The SGB bearer
 * token never reaches the browser; only validated image bytes are returned.
 * 404 means "no photo" so the UI falls back to the placeholder icon.
 */
export async function GET(request: Request) {
  const blocked = protectSameOriginBrowserApiRoute(request);

  if (blocked) {
    return blocked;
  }

  const session = await getActiveSgbSession();

  if (!session) {
    return json({ error: "SESSION_EXPIRED" }, 401);
  }

  const customerId = primaryAccountId(session.accounts);

  if (!customerId) {
    return json({ error: "account_not_found" }, 404);
  }

  try {
    const deviceUuid = await getOrCreateSgbDeviceUuid();
    const result = await callSgbApiRaw({
      method: "POST",
      host: "register",
      path: "/api/getcustomerphoto",
      flavor: SGB_FLAVOR,
      mode: "normal",
      token: session.token,
      deviceHeaders: await buildSgbDeviceHeaders(deviceUuid),
      jsonBody: { customer_id: customerId },
    });

    if (result.newToken && result.newToken !== session.token) {
      await rotateToken(result.newToken);
    }

    const contentType = result.contentType.split(";")[0]?.trim() ?? "";

    if (
      !ALLOWED_IMAGE_TYPES.test(contentType) ||
      result.body.byteLength === 0 ||
      result.body.byteLength > MAX_PHOTO_BYTES
    ) {
      return json({ error: "photo_not_found" }, 404);
    }

    return withApiProtectionHeaders(
      new NextResponse(result.body, {
        status: 200,
        headers: { "Content-Type": contentType },
      }),
      NO_STORE,
    );
  } catch (error) {
    console.error("[profile-photo] SGB call failed", describeError(error));

    if (error instanceof SgbApiError && error.kind === "session_expired") {
      return json({ error: "SESSION_EXPIRED" }, 401);
    }

    return json({ error: "photo_unavailable" }, 502);
  }
}
