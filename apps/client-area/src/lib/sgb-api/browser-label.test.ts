import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { normalizeUserAgent } from "./browser-label";

describe("normalizeUserAgent", () => {
  it("keeps the browser's User-Agent as it is", () => {
    const chrome =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

    assert.equal(normalizeUserAgent(chrome), chrome);
    assert.equal(normalizeUserAgent("  "), null);
    assert.equal(normalizeUserAgent(null), null);
  });
});
