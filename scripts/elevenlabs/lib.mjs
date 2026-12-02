import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_multilingual_v2";
export const DEFAULT_ELEVENLABS_OUTPUT_FORMAT = "mp3_44100_128";
export const KEYCHAIN_SERVICE = "remotion-ai-studio.elevenlabs.api-key";
const LEGACY_KEYCHAIN_SERVICE = "remotion-studio.elevenlabs.api-key";

let cachedKeychainApiKey;

/**
 * macOS キーチェーンから ELEVENLABS_API_KEY を取得する（平文ファイル不要）
 */
function readApiKeyFromMacKeychain() {
  if (cachedKeychainApiKey !== undefined) {
    return cachedKeychainApiKey;
  }
  if (process.platform !== "darwin") {
    cachedKeychainApiKey = null;
    return null;
  }

  const account = process.env.USER;
  for (const service of [KEYCHAIN_SERVICE, LEGACY_KEYCHAIN_SERVICE]) {
    const args = ["find-generic-password", "-s", service, "-w"];
    if (account) {
      args.splice(1, 0, "-a", account);
    }
    const res = spawnSync("security", args, { encoding: "utf8" });
    if (res.status === 0) {
      const key = res.stdout.trim();
      if (key) {
        cachedKeychainApiKey = key;
        return cachedKeychainApiKey;
      }
    }
  }

  cachedKeychainApiKey = null;
  return null;
}

/**
 * 公式 @elevenlabs/cli 実行用の環境変数を組み立てる（環境変数 → macOS キーチェーン）
 */
export function buildElevenLabsEnv() {
  const existing = (process.env.ELEVENLABS_API_KEY ?? "").trim();
  if (existing) {
    return { ...process.env };
  }
  const fromKeychain = readApiKeyFromMacKeychain();
  if (fromKeychain) {
    return {
      ...process.env,
      ELEVENLABS_API_KEY: fromKeychain,
    };
  }
  return { ...process.env };
}

export function getElevenLabsBin() {
  const binName =
    process.platform === "win32" ? "elevenlabs.cmd" : "elevenlabs";
  const localBin = path.resolve(process.cwd(), "node_modules", ".bin", binName);
  return fs.existsSync(localBin) ? localBin : "elevenlabs";
}

function runElevenLabsCli(cliArgs) {
  const env = buildElevenLabsEnv();
  if (!env.ELEVENLABS_API_KEY) {
    const hint =
      process.platform === "darwin"
        ? "`pnpm elevenlabs:key:set` で macOS キーチェーンへ登録するか、環境変数 `ELEVENLABS_API_KEY` を設定してください。"
        : "環境変数 `ELEVENLABS_API_KEY` を設定してください。";
    throw new Error(`ElevenLabs API キーが未設定です。${hint}`);
  }

  const bin = getElevenLabsBin();
  const res = spawnSync(bin, cliArgs, {
    encoding: "utf8",
    env,
    maxBuffer: 20 * 1024 * 1024,
    shell: process.platform === "win32",
  });

  if (res.error) {
    throw new Error(
      `elevenlabs CLI の起動に失敗しました (${bin}): ${res.error.message}`,
    );
  }
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || "").trim();
    throw new Error(
      `elevenlabs CLI の実行に失敗しました (exit ${res.status}):\n${detail}`,
    );
  }
  return res.stdout;
}

export function getDefaultElevenLabsVoiceId() {
  const voiceId = (process.env.ELEVENLABS_VOICE_ID ?? "").trim();
  return voiceId || undefined;
}

export function getDefaultElevenLabsModelId() {
  const modelId = (process.env.ELEVENLABS_MODEL_ID ?? "").trim();
  return modelId || DEFAULT_ELEVENLABS_MODEL_ID;
}

function getAudioDuration(audioPath) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      audioPath,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe 実行に失敗しました:\n${res.stderr}`);
  }
  return Number(res.stdout.trim());
}

function cleanVoiceSettings(settings) {
  if (!settings || typeof settings !== "object") return undefined;
  const allowed = [
    "stability",
    "similarity_boost",
    "style",
    "speed",
    "use_speaker_boost",
  ];
  const out = {};
  for (const key of allowed) {
    const val = settings[key];
    if (key === "use_speaker_boost") {
      if (typeof val === "boolean") out[key] = val;
    } else if (typeof val === "number" && Number.isFinite(val)) {
      out[key] = val;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * 公式 @elevenlabs/cli 経由で利用可能な Voice 一覧を取得する
 */
export async function listElevenLabsVoices({ search } = {}) {
  const cliArgs = [
    "voices",
    "search",
    "--page-size",
    "100",
    "--format",
    "json",
  ];
  if (search) {
    cliArgs.push("--search", String(search));
  }
  const stdout = runElevenLabsCli(cliArgs);
  const parsed = JSON.parse(stdout);
  const voices = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.voices)
      ? parsed.voices
      : [];

  return voices.map((v) => ({
    id: v.voice_id,
    name: v.name ?? "",
    category: v.category ?? "",
    labels: v.labels ?? {},
    description: v.description ?? "",
  }));
}

/**
 * 公式 @elevenlabs/cli 経由で 1 セリフを合成し保存する
 */
export async function synthesizeElevenLabsSpeech({
  voiceId,
  text,
  modelId,
  outputFormat = DEFAULT_ELEVENLABS_OUTPUT_FORMAT,
  languageCode,
  voiceSettings,
  outputPath,
}) {
  const resolvedVoiceId = (
    voiceId ??
    getDefaultElevenLabsVoiceId() ??
    ""
  ).trim();
  if (!resolvedVoiceId) {
    throw new Error(
      "ElevenLabs の voiceId が指定されていません。narration.json の engines.elevenlabs.voiceId または --voice / --speaker を指定してください（一覧確認: pnpm tts:elevenlabs --list-speakers）。",
    );
  }
  if (!text || !String(text).trim()) {
    throw new Error("読み上げテキスト (text) が空です。");
  }
  if (!outputPath) {
    throw new Error("出力パス (outputPath) を指定してください。");
  }

  const resolvedModelId = (modelId ?? getDefaultElevenLabsModelId()).trim();
  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const cliArgs = [
    "text-to-speech",
    "convert",
    "--voice-id",
    resolvedVoiceId,
    "--text",
    String(text),
    "--model-id",
    resolvedModelId,
    "--output-format",
    outputFormat,
    "-o",
    resolvedOut,
  ];

  // eleven_multilingual_v2 は language_code 非対応のため、指定時かつ対応モデルのみ付与
  if (languageCode && resolvedModelId !== "eleven_multilingual_v2") {
    cliArgs.push("--language-code", String(languageCode));
  }

  const cleanedSettings = cleanVoiceSettings(voiceSettings);
  if (cleanedSettings) {
    cliArgs.push("--voice-settings", JSON.stringify(cleanedSettings));
  }

  runElevenLabsCli(cliArgs);

  const durationSec = getAudioDuration(resolvedOut);
  return {
    outputPath: path.relative(process.cwd(), resolvedOut),
    voiceId: resolvedVoiceId,
    modelId: resolvedModelId,
    durationSec: Number(durationSec.toFixed(3)),
    framesAt30fps: Math.ceil(durationSec * 30),
  };
}
