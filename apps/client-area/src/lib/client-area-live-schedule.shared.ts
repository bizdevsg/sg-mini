const CLIENT_AREA_LIVE_TIME_ZONE = "Asia/Jakarta";
const CLIENT_AREA_LIVE_DURATION_MINUTES = 60;
const WEEKDAY_CODES = new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]);

export type ClientAreaLiveSchedule = {
  channelName: string;
  hour: number;
  href: string;
  id: string;
  minute: number;
};

export type ClientAreaActiveLiveSession = ClientAreaLiveSchedule & {
  occurrenceId: string;
};

const START_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/;
const MAX_CHANNEL_NAME_LENGTH = 80;

// Fallback used only when the jadwal-live API cannot be reached or returns an
// unexpected payload. An empty list from the API is respected as "no live".
export const CLIENT_AREA_LIVE_SCHEDULES: ClientAreaLiveSchedule[] = [
  {
    channelName: "Solid News",
    hour: 13,
    href: "https://www.tiktok.com/@solidgold_news",
    id: "solid-news-1330",
    minute: 30,
  },
  {
    channelName: "Solid News",
    hour: 8,
    href: "https://www.tiktok.com/@solidgold_news",
    id: "solid-news-0830",
    minute: 30,
  },
  {
    channelName: "Solid News",
    hour: 19,
    href: "https://www.tiktok.com/@solidgold_news",
    id: "solid-news-1900",
    minute: 0,
  },
];

function getJakartaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    timeZone: CLIENT_AREA_LIVE_TIME_ZONE,
    weekday: "short",
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    dateKey: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
    minute: Number(values.minute),
    weekday: values.weekday,
  };
}

function normalizeLiveUrl(value: unknown) {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

// "Live @solidgold_news" -> "@solidgold_news": the UI copy already says "live".
function normalizeChannelName(value: unknown) {
  if (typeof value !== "string") return null;

  const title = value.trim();
  const withoutPrefix = title.replace(/^live\s+/i, "").trim();
  const channelName = (withoutPrefix || title).slice(0, MAX_CHANNEL_NAME_LENGTH);

  return channelName || null;
}

function normalizeScheduleId(value: unknown) {
  if (typeof value === "number" && Number.isSafeInteger(value)) {
    return `jadwal-live-${value}`;
  }

  if (typeof value === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(value.trim())) {
    return `jadwal-live-${value.trim()}`;
  }

  return null;
}

/**
 * Maps the sg-admin `jadwal-live` payload to schedules. Returns null when the
 * payload has no `data` array (caller should use the fallback); individual
 * invalid rows are skipped. `start_time` is read as Asia/Jakarta wall time.
 */
export function parseClientAreaLiveSchedules(
  payload: unknown,
): ClientAreaLiveSchedule[] | null {
  if (!payload || typeof payload !== "object") return null;

  const data = (payload as { data?: unknown }).data;
  if (!Array.isArray(data)) return null;

  const schedules: ClientAreaLiveSchedule[] = [];

  for (const row of data) {
    if (!row || typeof row !== "object") continue;

    const record = row as Record<string, unknown>;
    const time =
      typeof record.start_time === "string"
        ? START_TIME_PATTERN.exec(record.start_time.trim())
        : null;
    const id = normalizeScheduleId(record.id);
    const channelName = normalizeChannelName(record.title);
    const href = normalizeLiveUrl(record.live_url);

    if (!time || !id || !channelName || !href) continue;

    schedules.push({
      channelName,
      hour: Number(time[1]),
      href,
      id,
      minute: Number(time[2]),
    });
  }

  return schedules;
}

/**
 * Validates the normalized list served by `/api/client-area/live-schedule`
 * (already mapped by parseClientAreaLiveSchedules on the server). Returns null
 * for a malformed payload so the caller keeps whatever it had.
 */
export function readClientAreaLiveSchedulesResponse(
  payload: unknown,
): ClientAreaLiveSchedule[] | null {
  if (!payload || typeof payload !== "object") return null;

  const data = (payload as { data?: unknown }).data;
  if (!Array.isArray(data)) return null;

  const schedules: ClientAreaLiveSchedule[] = [];

  for (const row of data) {
    if (!row || typeof row !== "object") continue;

    const record = row as Record<string, unknown>;
    const href = normalizeLiveUrl(record.href);

    if (
      typeof record.id !== "string" ||
      !record.id ||
      typeof record.channelName !== "string" ||
      !record.channelName ||
      !href ||
      !Number.isInteger(record.hour) ||
      !Number.isInteger(record.minute) ||
      (record.hour as number) < 0 ||
      (record.hour as number) > 23 ||
      (record.minute as number) < 0 ||
      (record.minute as number) > 59
    ) {
      continue;
    }

    schedules.push({
      channelName: record.channelName.slice(0, MAX_CHANNEL_NAME_LENGTH),
      hour: record.hour as number,
      href,
      id: record.id,
      minute: record.minute as number,
    });
  }

  return schedules;
}

export function getActiveClientAreaLiveSessions(
  date = new Date(),
  schedules: ClientAreaLiveSchedule[] = CLIENT_AREA_LIVE_SCHEDULES,
): ClientAreaActiveLiveSession[] {
  const jakarta = getJakartaDateParts(date);

  if (!WEEKDAY_CODES.has(jakarta.weekday)) {
    return [];
  }

  const currentMinute = jakarta.hour * 60 + jakarta.minute;

  return schedules.filter((schedule) => {
    const startMinute = schedule.hour * 60 + schedule.minute;
    return (
      currentMinute >= startMinute &&
      currentMinute < startMinute + CLIENT_AREA_LIVE_DURATION_MINUTES
    );
  })
    .sort(
      (left, right) =>
        right.hour * 60 + right.minute - (left.hour * 60 + left.minute),
    )
    .map((schedule) => ({
      ...schedule,
      occurrenceId: `${schedule.id}-${jakarta.dateKey}`,
    }));
}
