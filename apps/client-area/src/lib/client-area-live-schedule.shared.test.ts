import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getActiveClientAreaLiveSessions,
  parseClientAreaLiveSchedules,
  readClientAreaLiveSchedulesResponse,
} from "./client-area-live-schedule.shared";

const apiPayload = {
  data: [
    {
      id: 1,
      title: "Live @solidgold_news",
      start_time: "08:30",
      live_url: "https://www.tiktok.com/@solidgold_news",
      created_at: "2026-12-23T10:01:58+07:00",
      updated_at: "2026-12-23T10:01:58+07:00",
    },
  ],
  meta: { current_page: 1, per_page: 20, total: 1, last_page: 1 },
};

describe("parseClientAreaLiveSchedules", () => {
  it("maps the jadwal-live payload and drops the 'Live ' prefix", () => {
    assert.deepEqual(parseClientAreaLiveSchedules(apiPayload), [
      {
        channelName: "@solidgold_news",
        hour: 8,
        href: "https://www.tiktok.com/@solidgold_news",
        id: "jadwal-live-1",
        minute: 30,
      },
    ]);
  });

  it("returns null when there is no data array", () => {
    assert.equal(parseClientAreaLiveSchedules(null), null);
    assert.equal(parseClientAreaLiveSchedules({}), null);
    assert.equal(parseClientAreaLiveSchedules({ data: "x" }), null);
  });

  it("respects an empty list", () => {
    assert.deepEqual(parseClientAreaLiveSchedules({ data: [] }), []);
  });

  it("skips rows with a bad time, a non-https url or no title", () => {
    const row = apiPayload.data[0];
    const result = parseClientAreaLiveSchedules({
      data: [
        { ...row, id: 2, start_time: "25:00" },
        { ...row, id: 3, start_time: "8:30" },
        { ...row, id: 4, live_url: "javascript:alert(1)" },
        { ...row, id: 5, live_url: "http://www.tiktok.com/@x" },
        { ...row, id: 6, title: "   " },
        { ...row, id: 7, start_time: "19:00:00" },
      ],
    });

    assert.deepEqual(
      result?.map((schedule) => [schedule.id, schedule.hour, schedule.minute]),
      [["jadwal-live-7", 19, 0]],
    );
  });
});

describe("readClientAreaLiveSchedulesResponse", () => {
  it("accepts the normalized list served by the BFF route", () => {
    const schedules = parseClientAreaLiveSchedules(apiPayload) ?? [];

    assert.deepEqual(
      readClientAreaLiveSchedulesResponse({ data: schedules }),
      schedules,
    );
  });

  it("rejects malformed payloads and rows", () => {
    assert.equal(readClientAreaLiveSchedulesResponse(undefined), null);
    assert.equal(readClientAreaLiveSchedulesResponse({ data: {} }), null);
    assert.deepEqual(
      readClientAreaLiveSchedulesResponse({
        data: [
          { id: "a", channelName: "x", hour: 24, minute: 0, href: "https://a.b" },
          { id: "b", channelName: "x", hour: 1, minute: 0, href: "http://a.b" },
          { id: "c", channelName: "", hour: 1, minute: 0, href: "https://a.b" },
        ],
      }),
      [],
    );
  });
});

describe("getActiveClientAreaLiveSessions", () => {
  const schedules = parseClientAreaLiveSchedules(apiPayload) ?? [];

  it("is active for 60 minutes after the start time on weekdays (WIB)", () => {
    // Wed 2026-12-23 08:45 WIB
    const active = getActiveClientAreaLiveSessions(
      new Date("2026-12-23T01:45:00Z"),
      schedules,
    );

    assert.equal(active.length, 1);
    assert.equal(active[0].occurrenceId, "jadwal-live-1-2026-12-23");
  });

  it("is inactive before the start and after the hour", () => {
    assert.equal(
      getActiveClientAreaLiveSessions(new Date("2026-12-23T01:29:00Z"), schedules)
        .length,
      0,
    );
    assert.equal(
      getActiveClientAreaLiveSessions(new Date("2026-12-23T02:30:00Z"), schedules)
        .length,
      0,
    );
  });

  it("is inactive on weekends", () => {
    // Sat 2026-12-26 08:45 WIB
    assert.equal(
      getActiveClientAreaLiveSessions(new Date("2026-12-26T01:45:00Z"), schedules)
        .length,
      0,
    );
  });

  it("returns nothing for an empty schedule", () => {
    assert.equal(
      getActiveClientAreaLiveSessions(new Date("2026-12-23T01:45:00Z"), [])
        .length,
      0,
    );
  });
});
