"use client";

import { useEffect, useState } from "react";

import {
  getActiveClientAreaLiveSessions,
  readClientAreaLiveSchedulesResponse,
  type ClientAreaActiveLiveSession,
  type ClientAreaLiveSchedule,
} from "@/lib/client-area-live-schedule.shared";

const LIVE_SCHEDULE_REFRESH_INTERVAL_MS = 30_000;
const LIVE_SCHEDULE_FETCH_INTERVAL_MS = 5 * 60_000;
const LIVE_SCHEDULE_ENDPOINT = "/api/client-area/live-schedule";

export function useClientAreaLiveSchedule() {
  // null until the first successful load: nothing is announced from stale data.
  const [schedules, setSchedules] = useState<ClientAreaLiveSchedule[] | null>(
    null,
  );
  const [activeSessions, setActiveSessions] = useState<
    ClientAreaActiveLiveSession[]
  >([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSchedules() {
      try {
        const response = await fetch(LIVE_SCHEDULE_ENDPOINT, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) return;

        const nextSchedules = readClientAreaLiveSchedulesResponse(
          await response.json(),
        );

        if (nextSchedules) {
          setSchedules(nextSchedules);
        }
      } catch {
        // Keep the last known schedule; the next interval retries.
      }
    }

    void loadSchedules();
    const intervalId = window.setInterval(
      () => void loadSchedules(),
      LIVE_SCHEDULE_FETCH_INTERVAL_MS,
    );

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!schedules) return;

    function updateActiveSessions() {
      setActiveSessions(
        getActiveClientAreaLiveSessions(new Date(), schedules ?? []),
      );
    }

    updateActiveSessions();
    const intervalId = window.setInterval(
      updateActiveSessions,
      LIVE_SCHEDULE_REFRESH_INTERVAL_MS,
    );

    return () => window.clearInterval(intervalId);
  }, [schedules]);

  return activeSessions;
}
