import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  escapeRegExp,
  extractPropsFromExtraArgs,
  normalizeTtsService,
  parsePropsArg,
  resolveDefaultNarrationEngineFromRootContent,
  resolveSlugFromRootContent,
  stripJsxComments,
  toKebabCase,
  validateCompositionId,
} from "./render.mjs";

describe("scripts/render.mjs", () => {
  it("validates compositionId and rejects path traversal", () => {
    assert.equal(validateCompositionId("StudioIntro"), "StudioIntro");
    assert.equal(validateCompositionId("My_Video-01"), "My_Video-01");
    assert.throws(() => validateCompositionId(""));
    assert.throws(() => validateCompositionId("../secret"));
    assert.throws(() => validateCompositionId("foo/bar"));
    assert.throws(() => validateCompositionId("foo.*bar"));
  });

  it("normalizes known TTS services and rejects unknown ones in strict mode", () => {
    assert.equal(normalizeTtsService("nemo"), "voicevox");
    assert.equal(normalizeTtsService("AivisSpeech"), "aivis");
    assert.equal(normalizeTtsService("el"), "elevenlabs");
    assert.equal(normalizeTtsService("unknown-engine"), "unknown-engine");
    assert.throws(() =>
      normalizeTtsService("unknown-engine", { strict: true }),
    );
  });

  it("converts PascalCase to kebab-case", () => {
    assert.equal(toKebabCase("StudioIntro"), "studio-intro");
    assert.equal(toKebabCase("MyProductLaunch"), "my-product-launch");
  });

  it("escapes regex meta characters", () => {
    assert.equal(escapeRegExp("a.b+c?"), "a\\.b\\+c\\?");
  });

  it("resolves slug and default narrationEngine while ignoring JSX comments", () => {
    const sampleRoot = `
      import { StudioIntro } from "@videos/studio-intro";
      // <Composition id="StudioIntro" component={FakeComp} />
      export const RemotionRoot = () => (
        <>
          {/* <Composition id="StudioIntro" defaultProps={{ narrationEngine: "elevenlabs" }} /> */}
          <Composition
            id="StudioIntro"
            component={StudioIntro}
            defaultProps={{
              narrationEngine: "aivis",
            }}
          />
        </>
      );
    `;
    assert.equal(stripJsxComments(sampleRoot).includes("FakeComp"), false);
    assert.equal(
      resolveSlugFromRootContent(sampleRoot, "StudioIntro"),
      "studio-intro",
    );
    assert.equal(
      resolveDefaultNarrationEngineFromRootContent(sampleRoot, "StudioIntro"),
      "aivis",
    );
  });

  it("parses and extracts --props arguments safely", () => {
    assert.deepEqual(parsePropsArg('{"title":"Hello"}'), { title: "Hello" });
    assert.throws(() => parsePropsArg("{invalid json}"));
    assert.deepEqual(
      extractPropsFromExtraArgs(["--concurrency=4", '--props={"a":1}']),
      { index: 1, inline: true, value: '{"a":1}' },
    );
    assert.deepEqual(extractPropsFromExtraArgs(["--props", '{"a":2}']), {
      index: 0,
      inline: false,
      value: '{"a":2}',
    });
  });
});
