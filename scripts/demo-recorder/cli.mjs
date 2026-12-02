import path from "node:path";
import { pathToFileURL } from "node:url";
import { runDemoSuite } from "./lib.mjs";

const rawArgs = process.argv.slice(2);
const extractFrames = rawArgs.includes("--frames");
const scenarioArg = rawArgs.find((a) => !a.startsWith("--"));

if (!scenarioArg) {
  console.error("使い方: pnpm record:demo <scenario-file.mjs> [--frames]");
  console.error("例:     pnpm record:demo /path/to/demo-scenario.mjs --frames");
  process.exit(1);
}

const scenarioPath = path.resolve(scenarioArg);
const mod = await import(pathToFileURL(scenarioPath).href);
const rawConfig = mod.default ?? mod.scenario;

if (!rawConfig) {
  console.error(
    `エラー: シナリオファイルに default エクスポートが見つかりません -> ${scenarioPath}`,
  );
  process.exit(1);
}

const config =
  typeof rawConfig === "function" ? await rawConfig() : { ...rawConfig };

if (extractFrames) {
  config.extractFrames = true;
}

const results = await runDemoSuite(config);
console.log(JSON.stringify(results, null, 2));
