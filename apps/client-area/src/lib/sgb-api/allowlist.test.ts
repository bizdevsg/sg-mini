import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import { describe, it } from "node:test";

// allowlist.ts may pull in `server-only` through its imports — use the same
// no-op stub as the other SGB API tests.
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

describe("SGB allowlist — referral endpoints", async () => {
  const { assertAllowedSgbRequest, SgbAllowlistViolationError } = await import(
    "./allowlist"
  );

  it("accepts the four approved referral endpoints on the register host", () => {
    for (const endpoint of [
      "/api/v1/ca/uploadcustomertax",
      "/api/v1/ca/get/rekening",
      "/api/v1/ca/request/referral",
      "/api/v1/ca/submit/referral",
    ]) {
      assert.doesNotThrow(() =>
        assertAllowedSgbRequest("POST", "register", endpoint),
      );
    }
  });

  it("rejects other /api/v1/ca/ endpoints that were never approved", () => {
    for (const endpoint of [
      "/api/v1/ca/approve/referral",
      "/api/v1/ca/request/referral/status",
      "/api/v1/ca/delete/rekening",
    ]) {
      assert.throws(
        () => assertAllowedSgbRequest("POST", "register", endpoint),
        SgbAllowlistViolationError,
      );
    }
  });

  it("rejects the same paths with another method or on another host", () => {
    assert.throws(
      () => assertAllowedSgbRequest("GET", "register", "/api/v1/ca/get/rekening"),
      SgbAllowlistViolationError,
    );
    assert.throws(
      () => assertAllowedSgbRequest("POST", "trading", "/api/v1/ca/get/rekening"),
      SgbAllowlistViolationError,
    );
  });

  it("does not allow look-alike paths", () => {
    assert.throws(
      () => assertAllowedSgbRequest("POST", "register", "/api/v1/ca/get/rekening/extra"),
      SgbAllowlistViolationError,
    );
    assert.throws(
      () => assertAllowedSgbRequest("POST", "register", "/api/v1/ca/submit/referral2"),
      SgbAllowlistViolationError,
    );
  });
});
