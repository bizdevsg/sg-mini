/**
 * The device label sent to the API: the full User-Agent of the browser making
 * the current request, unchanged.
 */
const MAX_LENGTH = 512;

export function normalizeUserAgent(userAgent: string | null) {
  return userAgent?.trim().slice(0, MAX_LENGTH) || null;
}

/** Null outside a request (scripts, tests) or when the browser sends none. */
export async function readBrowserLabel() {
  try {
    const { headers } = await import("next/headers");

    return normalizeUserAgent((await headers()).get("user-agent"));
  } catch {
    return null;
  }
}
