import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeEngine,
  resolveLineOptions,
  validateSafeSubpath,
} from "./lib.mjs";

describe("scripts/tts/lib.mjs", () => {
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
