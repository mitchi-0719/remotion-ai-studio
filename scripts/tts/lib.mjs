import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  buildElevenLabsEnv,
  DEFAULT_ELEVENLABS_OUTPUT_FORMAT,
  getDefaultElevenLabsModelId,
  getDefaultElevenLabsVoiceId,
  synthesizeElevenLabsSpeech,
} from "../elevenlabs/lib.mjs";

export const ENGINE_PRESETS = {
  voicevox: {
    label: "VOICEVOX / VOICEVOX Nemo",
    defaultUrls: ["http://127.0.0.1:50121", "http://127.0.0.1:50021"],
    defaultSpeakerId: 10005,
    defaults: {
      speedScale: 1.03,
      intonationScale: 1.2,
      pitchScale: 0,
      volumeScale: 1.0,
      pauseLengthScale: 1.12,
      prePhonemeLength: 0.06,
      postPhonemeLength: 0.16,
    },
  },
  aivis: {
    label: "AivisSpeech",
    defaultUrls: ["http://127.0.0.1:10101"],
    defaultSpeakerId: 1937616896,
    defaults: {
      speedScale: 1.03,
      intonationScale: 1.05,
      tempoDynamicsScale: 1.0,
      pitchScale: 0,
      volumeScale: 1.0,
      pauseLengthScale: 1.1,
      prePhonemeLength: 0.06,
      postPhonemeLength: 0.16,
    },
  },
  elevenlabs: {
    label: "ElevenLabs",
    defaultUrls: ["https://api.elevenlabs.io/v1"],
    defaultSpeakerId: undefined,
    defaults: {
      outputFormat: DEFAULT_ELEVENLABS_OUTPUT_FORMAT,
    },
  },
};

const PARAM_KEYS = [
  "speedScale",
  "intonationScale",
  "pitchScale",
  "volumeScale",
  "pauseLengthScale",
  "prePhonemeLength",
  "postPhonemeLength",
  "tempoDynamicsScale",
];

function pickParams(obj) {
  if (!obj || typeof obj !== "object") return {};
  const result = {};
  for (const key of PARAM_KEYS) {
    if (typeof obj[key] === "number" && Number.isFinite(obj[key])) {
      result[key] = obj[key];
    }
  }
  return result;
}

const VOWEL_ROWS = [
  ["ア", "アカサタナハマヤラワガザダバパァャ"],
  ["イ", "イキシチニヒミリギジヂビピィ"],
  ["ウ", "ウクスツヌフムユルグズヅブプヴゥュ"],
  ["エ", "エケセテネヘメレゲゼデベペェ"],
  ["オ", "オコソトノホモヨロヲゴゾドボポォョ"],
];

function getLongVowelChar(prevChar) {
  for (const [vowel, chars] of VOWEL_ROWS) {
    if (chars.includes(prevChar)) return vowel;
  }
  return null;
}

/**
 * アクセント句照合用にひらがなをカタカナ化し、長音記号「ー」を母音文字へ展開する
 */
function normalizeAccentPhrase(text) {
  const katakana = String(text)
    .replace(/[.,!?、。！？]+$/g, "")
    .replace(/[\u3041-\u3096]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) + 0x60),
    );

  let out = "";
  for (const ch of katakana) {
    if (ch === "ー" && out.length > 0) {
      const vowel = getLongVowelChar(out[out.length - 1]);
      out += vowel ?? ch;
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * エンジン名を正規化する ("voicevox" | "aivis" | "elevenlabs")
 */
export function normalizeEngine(engine = "voicevox") {
  const key = String(engine).trim().toLowerCase();
  if (key === "voicevox" || key === "nemo" || key === "voicevox-nemo") {
    return "voicevox";
  }
  if (key === "aivis" || key === "aivisspeech" || key === "aivis-speech") {
    return "aivis";
  }
  if (key === "elevenlabs" || key === "eleven" || key === "el") {
    return "elevenlabs";
  }
  throw new Error(
    `未対応のエンジンです: "${engine}"。指定可能: voicevox | aivis | elevenlabs`,
  );
}

/**
 * 稼働中の TTS エンジン URL を検出する
 */
export async function detectEngineUrl({
  engine = "voicevox",
  preferredUrl,
  configEngineUrl,
  legacyEngineUrl,
  allowUnavailable = false,
} = {}) {
  const normalized = normalizeEngine(engine);
  const preset = ENGINE_PRESETS[normalized];
  const rawCandidates = [
    preferredUrl,
    configEngineUrl,
    normalized === "voicevox" ? legacyEngineUrl : undefined,
    ...preset.defaultUrls,
  ].filter(Boolean);

  const candidates = [...new Set(rawCandidates)];
  for (const baseUrl of candidates) {
    const url = baseUrl.replace(/\/+$/, "");
    try {
      const res = await fetch(`${url}/speakers`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) return url;
    } catch {
      // Try next candidate
    }
  }

  if (allowUnavailable) return null;

  throw new Error(
    `${preset.label} エンジンに接続できませんでした。アプリが起動しているか確認してください。確認先: ${candidates.join(", ")}`,
  );
}

/**
 * エンジンに登録されている話者・スタイル一覧を取得する
 */
export async function listSpeakers(engineUrl) {
  const res = await fetch(`${engineUrl.replace(/\/+$/, "")}/speakers`);
  if (!res.ok) {
    throw new Error(`話者一覧の取得に失敗しました (${res.status})`);
  }
  const speakers = await res.json();
  const rows = [];
  for (const s of speakers) {
    for (const style of s.styles ?? []) {
      rows.push({
        speaker: s.name,
        style: style.name,
        id: style.id,
      });
    }
  }
  return rows;
}

/**
 * ffprobe で音声ファイルの長さ（秒）を取得する
 */
export function getAudioDuration(audioPath) {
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

/**
 * エンジン別に話者ID・読み補正・合成パラメータを解決する
 */
export function resolveLineOptions({
  engine = "voicevox",
  config = {},
  line = {},
  cliSpeakerId,
}) {
  const normalized = normalizeEngine(engine);
  const preset = ENGINE_PRESETS[normalized];
  const engineTop = config.engines?.[normalized] ?? {};
  const engineLine = line.engines?.[normalized] ?? {};

  let speakerId;
  if (cliSpeakerId !== undefined) {
    speakerId = cliSpeakerId;
  } else if (normalized === "voicevox") {
    speakerId =
      engineLine.speakerId ??
      line.speakerId ??
      engineTop.speakerId ??
      config.speakerId ??
      preset.defaultSpeakerId;
  } else {
    // aivis 実行時は旧来トップレベル/行直下の VOICEVOX 用 speakerId を無視する
    speakerId =
      engineLine.speakerId ?? engineTop.speakerId ?? preset.defaultSpeakerId;
  }

  const kana =
    normalized === "voicevox"
      ? (engineLine.kana ?? line.kana)
      : engineLine.kana;
  const kanaReplacements =
    normalized === "voicevox"
      ? (engineLine.kanaReplacements ?? line.kanaReplacements)
      : engineLine.kanaReplacements;

  const accentOverrides = [
    ...(Array.isArray(config.accentOverrides) ? config.accentOverrides : []),
    ...(Array.isArray(engineTop.accentOverrides)
      ? engineTop.accentOverrides
      : []),
    ...(Array.isArray(line.accentOverrides) ? line.accentOverrides : []),
    ...(Array.isArray(engineLine.accentOverrides)
      ? engineLine.accentOverrides
      : []),
  ];

  const params = {
    ...preset.defaults,
    ...pickParams(config.defaults),
    ...pickParams(engineTop.defaults),
    ...pickParams(line),
    ...pickParams(engineLine),
  };

  const text = engineLine.text ?? line.text;

  return {
    speakerId,
    text,
    kana,
    kanaReplacements,
    accentOverrides,
    params,
  };
}

export function validateSafeSubpath(value, label) {
  if (!value || typeof value !== "string") {
    throw new Error(`${label} を指定してください。`);
  }
  const normalized = value.replace(/\\/g, "/");
  if (
    normalized.startsWith("/") ||
    /^[A-Za-z]:/.test(normalized) ||
    normalized.split("/").some((seg) => seg === "..")
  ) {
    throw new Error(
      `${label} に不正なパスが含まれています (${value})。相対パスのみ指定できます。`,
    );
  }
  return value;
}

/**
 * audio_query を構築し、読み補正・各種パラメータを反映する
 */
export async function buildAudioQuery({
  engine = "voicevox",
  engineUrl,
  speakerId,
  text,
  kana,
  kanaReplacements,
  accentOverrides = [],
  params = {},
}) {
  const base = engineUrl.replace(/\/+$/, "");
  const queryUrl = `${base}/audio_query?speaker=${speakerId}&text=${encodeURIComponent(text)}`;
  const qRes = await fetch(queryUrl, { method: "POST" });
  if (!qRes.ok) {
    throw new Error(
      `audio_query に失敗しました (${qRes.status}): ${await qRes.text()}\n` +
        `話者 ID (${speakerId}) が導入済みか \`pnpm tts:${engine} --list-speakers\` で確認してください。`,
    );
  }

  const query = await qRes.json();
  const rawKana = query.kana;

  if (kana || Array.isArray(kanaReplacements)) {
    let patchedKana = kana ?? query.kana;
    if (Array.isArray(kanaReplacements)) {
      for (const item of kanaReplacements) {
        if (
          item &&
          typeof item.from === "string" &&
          typeof item.to === "string"
        ) {
          patchedKana = patchedKana.replaceAll(item.from, item.to);
        }
      }
    }
    if (patchedKana && patchedKana !== query.kana) {
      const apUrl = `${base}/accent_phrases?speaker=${speakerId}&is_kana=true&text=${encodeURIComponent(patchedKana)}`;
      const apRes = await fetch(apUrl, { method: "POST" });
      if (!apRes.ok) {
        throw new Error(
          `accent_phrases (is_kana=true) に失敗しました (${apRes.status}): ${await apRes.text()}`,
        );
      }
      query.accent_phrases = await apRes.json();
      query.kana = patchedKana;
    }
  }

  if (Array.isArray(accentOverrides) && accentOverrides.length > 0) {
    const overrideMap = new Map();
    for (const item of accentOverrides) {
      if (!item || typeof item.phrase !== "string") continue;
      const isSplit =
        typeof item.splitAt === "number" &&
        Number.isInteger(item.splitAt) &&
        Array.isArray(item.accents) &&
        item.accents.length >= 2 &&
        item.accents.every((a) => typeof a === "number" && Number.isInteger(a));
      const isSingle =
        typeof item.accent === "number" && Number.isInteger(item.accent);
      if (isSplit || isSingle) {
        overrideMap.set(normalizeAccentPhrase(item.phrase), item);
      }
    }

    if (overrideMap.size > 0 && Array.isArray(query.accent_phrases)) {
      let changed = false;
      const nextPhrases = [];
      for (const p of query.accent_phrases) {
        const normalizedPhrase = normalizeAccentPhrase(
          (p.moras ?? []).map((m) => m.text).join(""),
        );
        if (overrideMap.has(normalizedPhrase)) {
          const item = overrideMap.get(normalizedPhrase);
          if (
            typeof item.splitAt === "number" &&
            Array.isArray(item.accents) &&
            item.splitAt > 0 &&
            item.splitAt < (p.moras?.length ?? 0)
          ) {
            nextPhrases.push(
              {
                moras: p.moras.slice(0, item.splitAt),
                accent: item.accents[0],
                pause_mora: null,
                is_interrogative: false,
              },
              {
                moras: p.moras.slice(item.splitAt),
                accent: item.accents[1],
                pause_mora: p.pause_mora ?? null,
                is_interrogative: p.is_interrogative ?? false,
              },
            );
            changed = true;
            continue;
          }
          if (typeof item.accent === "number" && p.accent !== item.accent) {
            p.accent = item.accent;
            changed = true;
          }
        }
        nextPhrases.push(p);
      }

      if (changed) {
        query.accent_phrases = nextPhrases;
        const mdUrl = `${base}/mora_data?speaker=${speakerId}`;
        const mdRes = await fetch(mdUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(query.accent_phrases),
        });
        if (!mdRes.ok) {
          throw new Error(
            `mora_data に失敗しました (${mdRes.status}): ${await mdRes.text()}`,
          );
        }
        query.accent_phrases = await mdRes.json();
      }
    }
  }

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "number" && Number.isFinite(value) && key in query) {
      query[key] = value;
    }
  }

  return {
    query,
    rawKana,
    appliedKana: query.kana,
  };
}

/**
 * 1セリフを TTS エンジンで合成し、MP3 として出力する
 */
export async function synthesizeLine({
  engine = "voicevox",
  engineUrl,
  speakerId,
  text,
  kana,
  kanaReplacements,
  accentOverrides,
  params,
  outputPath,
  tmpDir,
}) {
  const base = engineUrl.replace(/\/+$/, "");
  const { query } = await buildAudioQuery({
    engine,
    engineUrl: base,
    speakerId,
    text,
    kana,
    kanaReplacements,
    accentOverrides,
    params,
  });

  const sRes = await fetch(`${base}/synthesis?speaker=${speakerId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });
  if (!sRes.ok) {
    throw new Error(
      `synthesis に失敗しました (${sRes.status}): ${await sRes.text()}`,
    );
  }

  const resolvedOut = path.resolve(outputPath);
  const resolvedTmpDir = path.resolve(tmpDir ?? path.dirname(resolvedOut));
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  fs.mkdirSync(resolvedTmpDir, { recursive: true });

  const wavPath = path.join(
    resolvedTmpDir,
    `${path.basename(resolvedOut, path.extname(resolvedOut))}.${Date.now()}.wav`,
  );

  try {
    const wavBuf = Buffer.from(await sRes.arrayBuffer());
    fs.writeFileSync(wavPath, wavBuf);

    const ff = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        wavPath,
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "192k",
        resolvedOut,
      ],
      { encoding: "utf8" },
    );
    if (ff.status !== 0) {
      throw new Error(`ffmpeg MP3 変換に失敗しました:\n${ff.stderr}`);
    }

    const durationSec = getAudioDuration(resolvedOut);
    return {
      outputPath: path.relative(process.cwd(), resolvedOut),
      durationSec: Number(durationSec.toFixed(3)),
      framesAt30fps: Math.ceil(durationSec * 30),
    };
  } finally {
    fs.rmSync(wavPath, { force: true });
  }
}

function filterLines(lines, only) {
  if (!only || (Array.isArray(only) && only.length === 0)) {
    return lines;
  }
  const tokens = (Array.isArray(only) ? only : String(only).split(","))
    .map((s) => s.trim().replace(/\.mp3$/i, ""))
    .filter(Boolean);
  if (tokens.length === 0) return lines;

  const set = new Set(tokens);
  const filtered = lines.filter((line) =>
    set.has(String(line.name).replace(/\.mp3$/i, "")),
  );
  if (filtered.length === 0) {
    throw new Error(
      `--only に一致する行が見つかりませんでした: ${tokens.join(", ")}`,
    );
  }
  return filtered;
}

/**
 * 音声合成を行わず、各行の解決済み話者ID・読み仮名・アクセント句を確認する
 */
export async function inspectNarrationSuite(
  config,
  { engine = "voicevox", preferredUrl, speakerId: cliSpeakerId, only } = {},
) {
  const normalized = normalizeEngine(engine);
  if (normalized === "elevenlabs") {
    throw new Error(
      "ElevenLabs はクラウド TTS のため --inspect（audio_query / 仮名確認）には非対応です。--only <name> --out-dir out/<slug>/tmp/el-test で 1 行試聴してください。",
    );
  }
  const { lines = [] } = config;
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("config.lines に1件以上のセリフを指定してください。");
  }

  const engineUrl = await detectEngineUrl({
    engine: normalized,
    preferredUrl,
    configEngineUrl: config.engines?.[normalized]?.engineUrl,
    legacyEngineUrl: config.engineUrl,
  });

  const targetLines = filterLines(lines, only);
  const results = [];
  for (const line of targetLines) {
    const resolved = resolveLineOptions({
      engine: normalized,
      config,
      line,
      cliSpeakerId,
    });
    const { query, rawKana, appliedKana } = await buildAudioQuery({
      engine: normalized,
      engineUrl,
      speakerId: resolved.speakerId,
      text: resolved.text,
      kana: resolved.kana,
      kanaReplacements: resolved.kanaReplacements,
      accentOverrides: resolved.accentOverrides,
      params: resolved.params,
    });
    const accentPhrases = (query.accent_phrases ?? []).map((p) => ({
      text: (p.moras ?? []).map((m) => m.text).join(""),
      accent: p.accent,
    }));
    results.push({
      name: line.name,
      speakerId: resolved.speakerId,
      rawKana,
      appliedKana,
      accentPhrases,
    });
  }

  return { engine: normalized, engineUrl, results };
}

function prepareGeneration(config, only) {
  const { slug, outSubdir = "narration", lines = [] } = config;
  if (!slug || !/^[a-z]+(?:-[a-z]+)*$/.test(slug)) {
    throw new Error(
      `config.slug は英小文字とハイフンのみで指定してください (${slug ?? ""})。`,
    );
  }
  validateSafeSubpath(outSubdir, "config.outSubdir");
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("config.lines に1件以上のセリフを指定してください。");
  }

  const targetLines = filterLines(lines, only);
  for (const { name } of targetLines) validateSafeSubpath(name, "line.name");
  return { slug, outSubdir, targetLines };
}

function resolveElevenLabsVoiceId(config, line, cliSpeakerId) {
  const engineLine = line.engines?.elevenlabs;
  const engineTop = config.engines?.elevenlabs;
  return (
    cliSpeakerId ??
    engineLine?.voiceId ??
    engineLine?.speakerId ??
    engineTop?.voiceId ??
    engineTop?.speakerId ??
    getDefaultElevenLabsVoiceId()
  );
}

export async function generateConfiguredNarration(
  config,
  { only, outDir, onResult = () => {} } = {},
  {
    detect = detectEngineUrl,
    generate = generateNarrationSuite,
    hasElevenLabsKey = () =>
      Boolean(buildElevenLabsEnv().ELEVENLABS_API_KEY?.trim()),
  } = {},
) {
  const { targetLines } = prepareGeneration(config, only);
  const results = [];
  for (const engine of Object.keys(ENGINE_PRESETS)) {
    const result = { engine, status: "skipped" };
    try {
      let skipReason;
      let preferredUrl;
      if (engine === "elevenlabs") {
        const missing = targetLines.filter(
          (line) => !resolveElevenLabsVoiceId(config, line)?.trim(),
        );
        if (!hasElevenLabsKey())
          skipReason = "API キーが未設定（環境変数または macOS キーチェーン）";
        else if (missing.length)
          skipReason = `voiceId が未設定の行: ${missing.map((line) => line.name).join(", ")}`;
      } else {
        const configEngineUrl = config.engines?.[engine]?.engineUrl;
        const legacyEngineUrl =
          engine === "voicevox" ? config.engineUrl : undefined;
        preferredUrl = await detect({
          engine,
          configEngineUrl,
          legacyEngineUrl,
          allowUnavailable: !(configEngineUrl || legacyEngineUrl),
        });
        if (!preferredUrl)
          skipReason = "既定の接続先でエンジンが起動していません";
      }
      if (skipReason) {
        result.reason = skipReason;
      } else {
        const summary = await generate(config, {
          engine,
          preferredUrl,
          only,
          outDir: outDir ? path.join(outDir, engine) : undefined,
        });
        result.status = "generated";
        result.count = summary.results.length;
        result.outDir = path.dirname(summary.results[0].outputPath);
      }
    } catch (error) {
      result.status = "failed";
      result.reason = error.message;
    }
    results.push(result);
    onResult(result);
  }
  return results;
}

/**
 * 台本定義から public/<slug>/<outSubdir>/ 配下へナレーション音声を一括生成する
 */
export async function generateNarrationSuite(
  config,
  {
    engine = "voicevox",
    preferredUrl,
    speakerId: cliSpeakerId,
    outDir: customOutDir,
    only,
  } = {},
) {
  const normalized = normalizeEngine(engine);
  const { slug, outSubdir, targetLines } = prepareGeneration(config, only);

  const outDir = customOutDir
    ? path.resolve(customOutDir)
    : path.resolve("public", slug, outSubdir, normalized);
  fs.mkdirSync(outDir, { recursive: true });

  if (normalized === "elevenlabs") {
    const engineTop = config.engines?.elevenlabs ?? {};
    const results = [];
    for (const line of targetLines) {
      const safeName = validateSafeSubpath(line.name, "line.name");
      const engineLine = line.engines?.elevenlabs ?? {};
      const fileName = safeName.endsWith(".mp3") ? safeName : `${safeName}.mp3`;
      const outputPath = path.join(outDir, fileName);

      const voiceId = resolveElevenLabsVoiceId(config, line, cliSpeakerId);

      const modelId =
        engineLine.modelId ??
        engineTop.modelId ??
        getDefaultElevenLabsModelId();

      const languageCode = engineLine.languageCode ?? engineTop.languageCode;
      const outputFormat =
        engineLine.outputFormat ??
        engineTop.outputFormat ??
        DEFAULT_ELEVENLABS_OUTPUT_FORMAT;

      const voiceSettings = {
        ...(engineTop.voiceSettings ?? {}),
        ...(engineTop.defaults?.voiceSettings ?? {}),
        ...(engineLine.voiceSettings ?? {}),
      };

      const res = await synthesizeElevenLabsSpeech({
        voiceId,
        text: engineLine.text ?? line.text,
        modelId,
        languageCode,
        outputFormat,
        voiceSettings,
        outputPath,
      });

      const recommendedSceneSec = Number((res.durationSec + 1.4).toFixed(1));
      const item = {
        name: fileName,
        speakerId: res.voiceId,
        ...res,
        recommendedSceneSec,
      };
      results.push(item);
      console.log(
        `[TTS:elevenlabs] ${item.outputPath} -> ${item.durationSec}s (${item.framesAt30fps}f) / 推奨シーン尺目安: ${item.recommendedSceneSec}s (voiceId=${item.voiceId}, modelId=${item.modelId})`,
      );
    }
    return {
      engine: normalized,
      engineUrl: ENGINE_PRESETS.elevenlabs.defaultUrls[0],
      results,
    };
  }

  const engineUrl = await detectEngineUrl({
    engine: normalized,
    preferredUrl,
    configEngineUrl: config.engines?.[normalized]?.engineUrl,
    legacyEngineUrl: config.engineUrl,
  });

  const tmpDir = path.resolve("out", slug, "tmp", "tts-wav");
  fs.mkdirSync(tmpDir, { recursive: true });

  const results = [];
  try {
    for (const line of targetLines) {
      const safeName = validateSafeSubpath(line.name, "line.name");
      const fileName = safeName.endsWith(".mp3") ? safeName : `${safeName}.mp3`;
      const outputPath = path.join(outDir, fileName);
      const resolved = resolveLineOptions({
        engine: normalized,
        config,
        line,
        cliSpeakerId,
      });

      const res = await synthesizeLine({
        engine: normalized,
        engineUrl,
        speakerId: resolved.speakerId,
        text: resolved.text,
        kana: resolved.kana,
        kanaReplacements: resolved.kanaReplacements,
        accentOverrides: resolved.accentOverrides,
        params: resolved.params,
        outputPath,
        tmpDir,
      });

      const recommendedSceneSec = Number((res.durationSec + 1.4).toFixed(1));
      const item = {
        name: fileName,
        speakerId: resolved.speakerId,
        ...res,
        recommendedSceneSec,
      };
      results.push(item);
      console.log(
        `[TTS:${normalized}] ${item.outputPath} -> ${item.durationSec}s (${item.framesAt30fps}f) / 推奨シーン尺目安: ${item.recommendedSceneSec}s (speakerId=${item.speakerId})`,
      );
    }
    return { engine: normalized, engineUrl, results };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
