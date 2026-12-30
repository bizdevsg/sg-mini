import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import { describe, it } from "node:test";

// envelope.ts imports `server-only`, which only Next.js resolves — redirect it
// to the no-op stub the discovery scripts use.
const stubPath = path.resolve(process.cwd(), "scripts", "stubs", "server-only.cjs");
const moduleInternals = Module as unknown as {
  _resolveFilename: (request: string, ...rest: unknown[]) => string;
};
const originalResolveFilename = moduleInternals._resolveFilename;
moduleInternals._resolveFilename = function (request, ...rest) {
  return request === "server-only"
    ? stubPath
    : originalResolveFilename.call(this, request, ...rest);
};

describe("parseSgbEnvelope", async () => {
  const { parseSgbEnvelope } = await import("./envelope");

  it("treats HTTP 200 with headers.statusCode !== 200 as a failure", () => {
    const result = parseSgbEnvelope(200, {
      headers: { statusCode: 400 },
      data: null,
    });

    assert.equal(result.ok, false);
    assert.equal(result.ok === false && result.statusCode, 400);
  });

  it("succeeds only when HTTP 200 and statusCode is 200", () => {
    const result = parseSgbEnvelope(200, {
      headers: { statusCode: 200, message: "ok", customMessage: false },
      data: { value: 1 },
    });

    assert.equal(result.ok, true);
    assert.deepEqual(result.ok && result.data, { value: 1 });
  });

  it("flags an expired session on HTTP 401 and on the documented message", () => {
    const byHttp = parseSgbEnvelope(401, null);
    const byMessage = parseSgbEnvelope(200, {
      headers: { statusCode: 401, message: "Session has been expired" },
    });

    assert.equal(byHttp.ok === false && byHttp.sessionExpired, true);
    assert.equal(byMessage.ok === false && byMessage.sessionExpired, true);
  });

  it("normalizes common expired-token responses as an expired session", () => {
    const byForbiddenHttp = parseSgbEnvelope(403, null);
    const byStringStatus = parseSgbEnvelope(200, {
      headers: { statusCode: "403", message: "Forbidden" },
    });
    const byTokenMessage = parseSgbEnvelope(200, {
      headers: { statusCode: 400, message: "Bearer token expired" },
    });
    const byInvalidTokenMessage = parseSgbEnvelope(200, {
      headers: { statusCode: 400, message: "Invalid access token" },
    });

    assert.equal(
      byForbiddenHttp.ok === false && byForbiddenHttp.sessionExpired,
      true,
    );
    assert.equal(byStringStatus.ok === false && byStringStatus.sessionExpired, true);
    assert.equal(byTokenMessage.ok === false && byTokenMessage.sessionExpired, true);
    assert.equal(
      byInvalidTokenMessage.ok === false && byInvalidTokenMessage.sessionExpired,
      true,
    );
  });

  describe("strict session detection (/api/v1/ca/)", () => {
    const strict = { strictSessionDetection: true };
    const legacy = (statusCode: number, message: string) => ({
      success: false,
      statusCode,
      message,
    });

    it("does not end the session on 403 (account belongs to another user)", () => {
      const byHttp = parseSgbEnvelope(
        403,
        legacy(403, "Account belongs to another user"),
        strict,
      );

      assert.equal(byHttp.ok, false);
      assert.equal(byHttp.ok === false && byHttp.sessionExpired, false);
      assert.equal(byHttp.ok === false && byHttp.httpStatus, 403);
    });

    it("still ends the session on 401", () => {
      const result = parseSgbEnvelope(401, legacy(401, "Unauthorized"), strict);

      assert.equal(result.ok === false && result.sessionExpired, true);
    });

    it("does not guess from message text on other failures", () => {
      const result = parseSgbEnvelope(
        400,
        legacy(400, "Invalid access token"),
        strict,
      );

      assert.equal(result.ok === false && result.sessionExpired, false);
    });

    it("keeps the old behaviour (403 = expired) outside /api/v1/ca/", () => {
      const result = parseSgbEnvelope(403, null);

      assert.equal(result.ok === false && result.sessionExpired, true);
    });
  });
});
