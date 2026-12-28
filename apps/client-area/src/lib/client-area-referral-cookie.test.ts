import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseReferralCookie } from "./client-area-referral-cookie";

describe("parseReferralCookie", () => {
  it("finds the saved code among other cookies", () => {
    assert.equal(
      parseReferralCookie("a=1; sgb_ref=XAAA0000055; b=2"),
      "XAAA0000055",
    );
  });

  it("returns an empty string when absent or malformed", () => {
    assert.equal(parseReferralCookie(""), "");
    assert.equal(parseReferralCookie("x_sgb_ref=XAAA0000055"), "");
    assert.equal(parseReferralCookie("sgb_ref=<script>"), "");
  });
});
