import "server-only";

import {
  CLIENT_AREA_LIVE_SCHEDULES,
  parseClientAreaLiveSchedules,
  type ClientAreaLiveSchedule,
} from "@/lib/client-area-live-schedule.shared";
import { LIVE_SCHEDULE_API_URL } from "@/lib/env";
import { getSgAdminApiHeaders } from "@/lib/sg-admin-api";

export type ClientAreaLiveScheduleResult = {
  schedules: ClientAreaLiveSchedule[];
  source: "api" | "fallback";
};

const LIVE_SCHEDULE_TIMEOUT_MS = 8000;
const LIVE_SCHEDULE_REVALIDATE_SECONDS = 60;

function getFallbackLiveSchedules(): ClientAreaLiveScheduleResult {
  return { schedules: CLIENT_AREA_LIVE_SCHEDULES, source: "fallback" };
}

/**
 * Reads the live schedule from sg-admin (`/api/v1/jadwal-live`). The API needs
 * the Origin / X-API-Key headers, so it is only called from the server. A
 * failed request or an unexpected payload falls back to the built-in schedule;
 * a valid but empty list is respected (admin removed every session).
 */
export async function getClientAreaLiveSchedules(): Promise<ClientAreaLiveScheduleResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LIVE_SCHEDULE_TIMEOUT_MS);

  try {
    const response = await fetch(LIVE_SCHEDULE_API_URL, {
      headers: await getSgAdminApiHeaders(),
      next: { revalidate: LIVE_SCHEDULE_REVALIDATE_SECONDS },
      signal: controller.signal,
    });

    if (!response.ok) {
      return getFallbackLiveSchedules();
    }

    const schedules = parseClientAreaLiveSchedules(await response.json());

    return schedules
      ? { schedules, source: "api" }
      : getFallbackLiveSchedules();
  } catch {
    return getFallbackLiveSchedules();
  } finally {
    clearTimeout(timeout);
  }
}
