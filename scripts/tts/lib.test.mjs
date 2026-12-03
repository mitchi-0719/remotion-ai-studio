import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  generateConfiguredNarration,
  normalizeEngine,
  resolveLineOptions,
  validateSafeSubpath,
} from "./lib.mjs";

describe("scripts/tts/lib.mjs", () => {
  it("generates available services, reports skips, and continues after failures", async () => {
    const config = {
      slug: "demo",
      engines: {
        aivis: { engineUrl: "http://localhost:10101" },
        elevenlabs: { voiceId: "test-voice" },
      },
      lines: [{ name: "intro", text: "こんにちは" }],
    };
    const calls = [];
    const results = await generateConfiguredNarration(
      config,
      { outDir: "test-output", only: "intro" },
      {
        detect: async ({ engine, configEngineUrl, allowUnavailable }) => {
          if (engine === "voicevox") {
            assert.equal(allowUnavailable, true);
            return null;
          }
          assert.equal(allowUnavailable, false);
          return configEngineUrl;
        },
        hasElevenLabsKey: () => true,
        generate: async (_, options) => {
          calls.push(options.engine);
          assert.equal(options.only, "intro");
          assert.match(options.outDir, new RegExp(`${options.engine}$`));
          if (options.engine === "aivis") throw new Error("合成失敗");
          return { results: [{ outputPath: `${options.outDir}/intro.mp3` }] };
        },
      },
    );
    assert.deepEqual(calls, ["aivis", "elevenlabs"]);
    assert.deepEqual(
      results.map((result) => result.status),
      ["skipped", "failed", "generated"],
    );
    assert.equal(results[1].reason, "合成失敗");
    assert.equal(results[2].count, 1);
  });

  it("skips ElevenLabs when credentials or a selected line's voice is missing", async () => {
    const config = {
      slug: "demo",
      lines: [
        {
          name: "one",
          text: "あ",
          engines: { elevenlabs: { voiceId: "test-voice" } },
        },
        { name: "two", text: "い", engines: { elevenlabs: { voiceId: " " } } },
      ],
    };
    for (const hasKey of [false, true]) {
      const results = await generateConfiguredNarration(
        config,
        {},
        {
          detect: async () => null,
          hasElevenLabsKey: () => hasKey,
          generate: async () => assert.fail("合成を呼び出さない"),
        },
      );
      assert(results.every((result) => result.status === "skipped"));
      assert.match(results[2].reason, hasKey ? /voiceId.*two/ : /API キー/);
    }
  });

  it("normalizes TTS engine names", () => {
    assert.equal(normalizeEngine("voicevox-nemo"), "voicevox");
    assert.equal(normalizeEngine("aivisspeech"), "aivis");
    assert.equal(normalizeEngine("el"), "elevenlabs");
    assert.throws(() => normalizeEngine("unknown"));
  });

  it("resolves line options and engine-specific text safely", () => {
    const config = {
      speakerId: 10005,
      defaults: { speedScale: 1.05 },
      engines: {
        aivis: { speakerId: 1937616896 },
      },
    };
    const line = {
      name: "01-hero",
      text: "エーアイ",
      engines: {
        aivis: { text: "AI" },
      },
    };

    const vv = resolveLineOptions({ engine: "voicevox", config, line });
    assert.equal(vv.speakerId, 10005);
    assert.equal(vv.text, "エーアイ");
    assert.equal(vv.params.speedScale, 1.05);

    const av = resolveLineOptions({ engine: "aivis", config, line });
    assert.equal(av.speakerId, 1937616896);
    assert.equal(av.text, "AI");
  });

  it("rejects path traversal in outSubdir and line.name", () => {
    assert.equal(validateSafeSubpath("narration", "outSubdir"), "narration");
    assert.equal(
      validateSafeSubpath("01-hero.mp3", "line.name"),
      "01-hero.mp3",
    );
    assert.throws(() => validateSafeSubpath("../escape", "outSubdir"));
    assert.throws(() => validateSafeSubpath("/abs/path", "line.name"));
    assert.throws(() => validateSafeSubpath("C:\\win\\path", "line.name"));
  });
});
