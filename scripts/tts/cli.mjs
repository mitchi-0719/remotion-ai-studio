import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  detectEngineUrl,
  generateNarrationSuite,
  inspectNarrationSuite,
  listSpeakers,
  normalizeEngine,
} from "./lib.mjs";
import { listElevenLabsVoices } from "../elevenlabs/lib.mjs";

const args = process.argv.slice(2);
const VALUE_FLAGS = new Set([
  "--engine",
  "--url",
  "--speaker",
  "--voice",
  "--out-dir",
  "--only",
]);

function getFlagValue(flag) {
  const eq = args.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return undefined;
}

function getPositionalArgs() {
  const positionals = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a.startsWith("--")) {
      if (!a.includes("=") && VALUE_FLAGS.has(a)) {
        i += 1;
      }
      continue;
    }
    positionals.push(a);
  }
  return positionals;
}

function printHelp() {
  console.error("使い方:");
  console.error(
    "  VOICEVOX で一括生成:    pnpm tts:voicevox <script.json|script.mjs>",
  );
  console.error(
    "  AivisSpeech で一括生成: pnpm tts:aivis <script.json|script.mjs>",
  );
  console.error(
    "  ElevenLabs で一括生成:  pnpm tts:elevenlabs <script.json|script.mjs>",
  );
  console.error("  話者ID一覧を確認:       pnpm tts:voicevox --list-speakers");
  console.error("                          pnpm tts:aivis --list-speakers");
  console.error(
    "                          pnpm tts:elevenlabs --list-speakers",
  );
  console.error(
    "  読み・アクセント確認:   pnpm tts:voicevox <script.json> --inspect [--only name1,name2]",
  );
  console.error("");
  console.error("主なオプション:");
  console.error(
    "  --engine <voicevox|aivis|elevenlabs>  使用エンジン指定 (既定: voicevox)",
  );
  console.error(
    "  --speaker / --voice <id>              話者ID / ElevenLabs voice_id を一時上書き",
  );
  console.error(
    "  --url <http://...>                    エンジンURLを一時上書き",
  );
  console.error(
    "  --out-dir <path>                      出力先ディレクトリを一時上書き",
  );
  console.error(
    "  --only <name1,name2>                  指定した行のみ生成・確認",
  );
  console.error(
    "  --inspect                             音声を生成せず読み仮名・アクセント句を確認",
  );
  console.error(
    "  --list-speakers / --list-voices       話者・スタイル一覧を表示",
  );
}

const engine = normalizeEngine(getFlagValue("--engine") ?? "voicevox");
const preferredUrl = getFlagValue("--url");
const rawSpeaker = getFlagValue("--speaker") ?? getFlagValue("--voice");
const outDir = getFlagValue("--out-dir");
const only = getFlagValue("--only");

let speakerId;
if (rawSpeaker !== undefined) {
  if (engine === "elevenlabs") {
    speakerId = rawSpeaker;
  } else {
    speakerId = Number(rawSpeaker);
    if (!Number.isInteger(speakerId)) {
      console.error(
        `エラー: --speaker には整数を指定してください (${rawSpeaker})`,
      );
      process.exit(1);
    }
  }
}

if (args.includes("--list-speakers") || args.includes("--list-voices")) {
  if (engine === "elevenlabs") {
    const voices = await listElevenLabsVoices();
    console.log(`Connected [elevenlabs]: https://api.elevenlabs.io/v1`);
    for (const v of voices) {
      const meta = [v.category, v.labels?.language, v.labels?.accent]
        .filter(Boolean)
        .join(" / ");
      console.log(`  id=${v.id}\t${v.name}${meta ? ` (${meta})` : ""}`);
    }
    process.exit(0);
  }
  const engineUrl = await detectEngineUrl({ engine, preferredUrl });
  const speakers = await listSpeakers(engineUrl);
  console.log(`Connected [${engine}]: ${engineUrl}`);
  for (const row of speakers) {
    console.log(`  id=${row.id}\t${row.speaker} (${row.style})`);
  }
  process.exit(0);
}

const [scriptArg] = getPositionalArgs();
if (!scriptArg) {
  printHelp();
  process.exit(1);
}

const resolved = path.resolve(scriptArg);
if (!fs.existsSync(resolved)) {
  console.error(`エラー: ファイルが見つかりません -> ${resolved}`);
  process.exit(1);
}

let config;
if (resolved.endsWith(".json")) {
  config = JSON.parse(fs.readFileSync(resolved, "utf8"));
} else {
  const mod = await import(pathToFileURL(resolved).href);
  const raw = mod.default ?? mod.narration;
  config = typeof raw === "function" ? await raw() : raw;
}

if (args.includes("--inspect")) {
  const info = await inspectNarrationSuite(config, {
    engine,
    preferredUrl,
    speakerId,
    only,
  });
  console.log(JSON.stringify(info, null, 2));
  process.exit(0);
}

const summary = await generateNarrationSuite(config, {
  engine,
  preferredUrl,
  speakerId,
  outDir,
  only,
});
console.log(JSON.stringify(summary.results, null, 2));
