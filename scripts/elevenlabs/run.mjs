import { spawnSync } from "node:child_process";
import { buildElevenLabsEnv, getElevenLabsBin } from "./lib.mjs";

const res = spawnSync(getElevenLabsBin(), process.argv.slice(2), {
  stdio: "inherit",
  env: buildElevenLabsEnv(),
  shell: process.platform === "win32",
});

if (res.error) {
  console.error(`elevenlabs CLI の起動に失敗しました: ${res.error.message}`);
  process.exit(1);
}

process.exit(res.status ?? 1);
