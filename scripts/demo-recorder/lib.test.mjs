import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateClipName, validatePadColor, validateSlug } from "./lib.mjs";

describe("scripts/demo-recorder/lib.mjs", () => {
  it("validates slug format strictly", () => {
    assert.equal(validateSlug("my-app"), "my-app");
    assert.throws(() => validateSlug(""));
    assert.throws(() => validateSlug("MyApp"));
    assert.throws(() => validateSlug("../escape"));
  });

  it("validates clip names against path traversal", () => {
    assert.equal(validateClipName("demo-1-feature"), "demo-1-feature");
    assert.equal(validateClipName("demo-1.mp4"), "demo-1.mp4");
    assert.throws(() => validateClipName("../bad"));
    assert.throws(() => validateClipName("sub/dir"));
    assert.throws(() => validateClipName("sub\\dir"));
  });

  it("validates padColor format", () => {
    assert.equal(validatePadColor("#ffffff"), "#ffffff");
    assert.equal(validatePadColor("#0f172a"), "#0f172a");
    assert.equal(validatePadColor("black"), "black");
    assert.throws(() => validatePadColor("white,scale=10:10"));
    assert.throws(() => validatePadColor("#12"));
  });
});
