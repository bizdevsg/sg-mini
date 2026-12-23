import { NextResponse } from "next/server";

import {
  protectSameOriginBrowserApiRoute,
  withApiProtectionHeaders,
} from "@/lib/api-protection";
import { getClientAreaLiveSchedules } from "@/lib/client-area-live-schedule.server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const blockedResponse = protectSameOriginBrowserApiRoute(request);

  if (blockedResponse) {
    return blockedResponse;
  }

  const { schedules, source } = await getClientAreaLiveSchedules();

  return withApiProtectionHeaders(
    NextResponse.json({
      data: schedules,
      meta: { source, total: schedules.length },
    }),
    {
      cacheControl: "private, no-store, max-age=0",
    },
  );
}
