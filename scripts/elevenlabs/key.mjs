import { spawnSync } from "node:child_process";

const KEYCHAIN_SERVICE = "remotion-ai-studio.elevenlabs.api-key";
const action = process.argv[2];

if (action !== "set" && action !== "clear") {
  console.error("使い方: node scripts/elevenlabs/key.mjs <set|clear>");
  process.exit(1);
}

if (process.platform !== "darwin") {
  console.log(
    "macOS 以外の環境では、環境変数 ELEVENLABS_API_KEY を設定してください。",
  );
  if (process.platform === "win32") {
    console.log('  PowerShell: $env:ELEVENLABS_API_KEY = "sk_..."');
  } else {
    console.log('  Shell:      export ELEVENLABS_API_KEY="sk_..."');
  }
  process.exit(0);
}

const account = process.env.USER ?? "";
const args =
  action === "set"
    ? [
        "add-generic-password",
        "-U",
        "-a",
        account,
        "-s",
        KEYCHAIN_SERVICE,
        "-w",
      ]
    : ["delete-generic-password", "-a", account, "-s", KEYCHAIN_SERVICE];

const res = spawnSync("security", args, { stdio: "inherit" });
if (res.error) {
  console.error(`security コマンドの実行に失敗しました: ${res.error.message}`);
  process.exit(1);
}
process.exit(res.status ?? 1);
