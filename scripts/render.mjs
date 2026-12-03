// scripts/render.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const SLUG_PATTERN = /^[a-z]+(?:-[a-z]+)*$/;
export const ALLOWED_TTS_SERVICES = new Set([
  "voicevox",
  "aivis",
  "elevenlabs",
]);

export function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function validateCompositionId(compId) {
  if (!compId || typeof compId !== "string") {
    throw new Error("CompositionId を指定してください。");
  }
  if (
    compId.includes("..") ||
    compId.includes("/") ||
    compId.includes("\\") ||
    !/^[A-Za-z0-9_-]+$/.test(compId)
  ) {
    throw new Error(
      `エラー: 不正な CompositionId です (${compId})。英数字・ハイフン・アンダースコアのみ指定できます。`,
    );
  }
  return compId;
}

export function normalizeTtsService(raw, { strict = false } = {}) {
  if (!raw) return null;
  const key = String(raw).trim().toLowerCase();
  if (!key) return null;
  if (key === "voicevox" || key === "nemo" || key === "voicevox-nemo") {
    return "voicevox";
  }
  if (key === "aivis" || key === "aivisspeech" || key === "aivis-speech") {
    return "aivis";
  }
  if (key === "elevenlabs" || key === "eleven" || key === "el") {
    return "elevenlabs";
  }
  if (strict) {
    throw new Error(
      `エラー: 未対応の --tts サービスです (${raw})。指定可能: voicevox | aivis | elevenlabs`,
    );
  }
  return key.replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || null;
}

export function toKebabCase(str) {
  return String(str)
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export function stripJsxComments(content) {
  return String(content)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

export function getCompositionBlockFromRootContent(content, compId) {
  const cleaned = stripJsxComments(content);
  const escapedId = escapeRegExp(compId);
  const idPattern = new RegExp(`id\\s*=\\s*["']${escapedId}["']`);
  const idMatch = idPattern.exec(cleaned);
  if (!idMatch) return null;

  const compStart = cleaned.lastIndexOf("<Composition", idMatch.index);
  if (compStart === -1) return null;

  const nextComp = cleaned.indexOf("<Composition", idMatch.index + 1);
  const compEnd = nextComp === -1 ? cleaned.length : nextComp;
  return { content: cleaned, block: cleaned.slice(compStart, compEnd) };
}

export function findCompositionRegistration(
  compId,
  sourceDir = path.resolve("src"),
) {
  // 従来の Root.tsx 登録も引き続き扱う。
  const rootPath = path.join(sourceDir, "Root.tsx");
  if (fs.existsSync(rootPath)) {
    const content = fs.readFileSync(rootPath, "utf8");
    if (getCompositionBlockFromRootContent(content, compId)) {
      return { content, slug: resolveSlugFromRootContent(content, compId) };
    }
  }

  const videos = path.join(sourceDir, "videos");
  if (!fs.existsSync(videos)) return null;
  for (const directory of fs.readdirSync(videos, { withFileTypes: true })) {
    if (!directory.isDirectory() || !SLUG_PATTERN.test(directory.name))
      continue;
    const index = path.join(videos, directory.name, "index.tsx");
    if (!fs.existsSync(index)) continue;
    const content = fs.readFileSync(index, "utf8");
    if (getCompositionBlockFromRootContent(content, compId)) {
      return { content, slug: directory.name };
    }
  }
  return null;
}

export function resolveSlugFromRootContent(content, compId) {
  const found = getCompositionBlockFromRootContent(content, compId);
  if (!found) return null;

  // import { ComponentA, ... } from "@videos/<slug>" を収集
  const componentToSlug = new Map();
  const importRegex =
    /import\s+\{([^}]+)\}\s+from\s+["'](?:@videos\/|\.\.?\/videos\/)([a-z]+(?:-[a-z]+)*)(?:\/[^"']*)?["']/g;

  for (const match of found.content.matchAll(importRegex)) {
    const names = match[1].split(",").map((s) =>
      s
        .trim()
        .split(/\s+as\s+/)
        .pop()
        .trim(),
    );
    const slugName = match[2];
    for (const name of names) {
      if (name) componentToSlug.set(name, slugName);
    }
  }

  const compMatch = /component\s*=\s*\{\s*([A-Za-z0-9_]+)\s*\}/.exec(
    found.block,
  );
  if (!compMatch) return null;

  return componentToSlug.get(compMatch[1]) ?? null;
}

export function resolveDefaultNarrationEngineFromRootContent(content, compId) {
  const found = getCompositionBlockFromRootContent(content, compId);
  if (!found) return null;
  const match = /narrationEngine\s*:\s*["']([^"']+)["']/.exec(found.block);
  return match ? normalizeTtsService(match[1]) : null;
}

export function parsePropsArg(rawValue) {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  if (trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed);
    } catch (err) {
      throw new Error(
        `エラー: --props の JSON 解析に失敗しました: ${err.message}`,
        { cause: err },
      );
    }
  }
  const filePath = path.resolve(trimmed);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (err) {
      throw new Error(
        `エラー: --props ファイル (${filePath}) の JSON 解析に失敗しました: ${err.message}`,
        { cause: err },
      );
    }
  }
  return null;
}

export function extractPropsFromExtraArgs(argsList) {
  for (let i = 0; i < argsList.length; i++) {
    const a = argsList[i];
    if (a.startsWith("--props=")) {
      return { index: i, inline: true, value: a.slice("--props=".length) };
    }
    if (a === "--props" && i + 1 < argsList.length) {
      return { index: i, inline: false, value: argsList[i + 1] };
    }
  }
  return null;
}

function main() {
  const rawArgs = process.argv.slice(2);
  const isDraft = rawArgs.includes("--draft");

  let explicitSlug = null;
  let explicitTts = null;
  const filteredArgs = [];

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === "--draft") continue;
    if (arg.startsWith("--slug=")) {
      explicitSlug = arg.slice("--slug=".length);
      continue;
    }
    if (arg === "--slug" && i + 1 < rawArgs.length) {
      explicitSlug = rawArgs[i + 1];
      i++;
      continue;
    }
    if (arg.startsWith("--tts=") || arg.startsWith("--engine=")) {
      explicitTts = arg.slice(arg.indexOf("=") + 1);
      continue;
    }
    if ((arg === "--tts" || arg === "--engine") && i + 1 < rawArgs.length) {
      explicitTts = rawArgs[i + 1];
      i++;
      continue;
    }
    filteredArgs.push(arg);
  }

  const [compositionId, ...extraArgs] = filteredArgs;

  if (!compositionId) {
    console.error("使い方:");
    console.error(
      "  試作書き出し (out/<slug>/tmp/): pnpm render:draft <CompositionId> [--tts <voicevox|aivis|elevenlabs>] [--slug <slug>] [remotion options]",
    );
    console.error(
      "  本番書き出し (out/<slug>/):     pnpm render <CompositionId> [--tts <voicevox|aivis|elevenlabs>] [--slug <slug>] [remotion options]",
    );
    console.error("\n登録済みComposition一覧を確認するには: pnpm compositions");
    process.exit(1);
  }

  validateCompositionId(compositionId);

  if (explicitSlug !== null && !SLUG_PATTERN.test(explicitSlug)) {
    console.error(
      `エラー: --slug には英小文字とハイフンのみ指定してください (${explicitSlug})`,
    );
    process.exit(1);
  }

  const registration = findCompositionRegistration(compositionId);
  const slug = explicitSlug ?? registration?.slug ?? toKebabCase(compositionId);

  const existingPropsInfo = extractPropsFromExtraArgs(extraArgs);
  const existingPropsObj = existingPropsInfo
    ? parsePropsArg(existingPropsInfo.value)
    : null;

  const normalizedExplicitTts = normalizeTtsService(explicitTts, {
    strict: true,
  });
  const defaultEngine = registration
    ? resolveDefaultNarrationEngineFromRootContent(
        registration.content,
        compositionId,
      )
    : null;
  const ttsService =
    normalizedExplicitTts ??
    normalizeTtsService(existingPropsObj?.narrationEngine) ??
    defaultEngine;

  if (normalizedExplicitTts && registration && !defaultEngine) {
    console.warn(
      `警告: Composition "${compositionId}" の defaultProps に narrationEngine が定義されていません。--tts ${normalizedExplicitTts} が反映されない可能性があります。`,
    );
  }

  // --tts が明示指定された場合、public/<slug>/narration/<service>/*.mp3 の存在を確認する
  if (normalizedExplicitTts) {
    const narrationRoot = path.resolve("public", slug, "narration");
    const narrationJson = path.resolve("src/videos", slug, "narration.json");
    const engineDir = path.join(narrationRoot, normalizedExplicitTts);
    const shouldCheckNarration =
      fs.existsSync(narrationRoot) || fs.existsSync(narrationJson);
    const hasMp3 =
      fs.existsSync(engineDir) &&
      fs.readdirSync(engineDir).some((f) => f.endsWith(".mp3"));

    if (shouldCheckNarration && !hasMp3) {
      console.error(
        `エラー: ナレーション音声が見つかりません -> ${path.relative(process.cwd(), engineDir)}`,
      );
      console.error(
        `先に \`pnpm tts:${normalizedExplicitTts} src/videos/${slug}/narration.json\` を実行してください。`,
      );
      process.exit(1);
    }
  }

  // --tts が明示指定された場合、Remotion へ渡す --props に narrationEngine を自動マージする
  const remotionExtraArgs = [...extraArgs];
  if (normalizedExplicitTts) {
    const mergedProps = {
      ...(existingPropsObj ?? {}),
      narrationEngine: normalizedExplicitTts,
    };
    const mergedJson = JSON.stringify(mergedProps);
    if (existingPropsInfo) {
      if (existingPropsInfo.inline) {
        remotionExtraArgs[existingPropsInfo.index] = `--props=${mergedJson}`;
      } else {
        remotionExtraArgs[existingPropsInfo.index + 1] = mergedJson;
      }
    } else {
      remotionExtraArgs.push(`--props=${mergedJson}`);
    }
  }

  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  const baseName = ttsService
    ? `${compositionId}_${ttsService}`
    : compositionId;
  const outDir = isDraft
    ? path.resolve("out", slug, "tmp")
    : path.resolve("out", slug);
  const fileName = isDraft ? `${baseName}-${timestamp}.mp4` : `${baseName}.mp4`;
  const outPath = path.join(outDir, fileName);

  fs.mkdirSync(outDir, { recursive: true });

  console.log(
    `[${isDraft ? "DRAFT" : "RELEASE"}] (slug: ${slug}${ttsService ? `, tts: ${ttsService}` : ""}) 書き出し開始 -> ${path.relative(process.cwd(), outPath)}`,
  );

  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "remotion",
      "render",
      compositionId,
      outPath,
      ...remotionExtraArgs,
    ],
    { stdio: "inherit", shell: process.platform === "win32" },
  );

  process.exit(result.status ?? 1);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
