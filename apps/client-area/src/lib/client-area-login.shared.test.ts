import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readSgbLogin } from "./client-area-login.shared";

const ok = { statusCode: 200 };

describe("readSgbLogin", () => {
  it("follows the order of the guide", () => {
    const cases: [unknown, string][] = [
      [{ headers: { statusCode: 429 }, data: { isBlocked: 1 } }, "blocked"],
      [{ headers: { statusCode: 400 }, failed_login: 1 }, "failed"],
      [{ headers: ok, errType: "set-new-password" }, "restricted"],
      [{ headers: ok, data: { token: "t", setNewPassword: 1 } }, "set_password"],
      [{ headers: ok, data: { token: "t", verify: 0 } }, "set_password"],
      [{ headers: ok, data: { token: "t", otpRequired: 1, verify: 1 } }, "otp"],
      [{ headers: ok, data: { token: "t", otpRequired: 0, verify: 1 } }, "success"],
    ];

    for (const [payload, kind] of cases) {
      assert.equal(readSgbLogin(payload).kind, kind);
    }
  });

  it("reads failed_login from the root only", () => {
    assert.equal(readSgbLogin({ headers: ok, failed_login: 3 }).failedLogin, 3);
    assert.equal(
      readSgbLogin({ headers: ok, data: { failed_login: 3 } }).failedLogin,
      null,
    );
  });
});
