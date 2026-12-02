# Security Policy

## 脆弱性の報告について

本リポジトリにおけるセキュリティ上の問題（スクリプトのパストラバーサル、コマンドインジェクション、認証情報の意図しない露出など）を発見された場合は、公開の Issue ではなく **GitHub Security Advisories（Private vulnerability reporting）** から非公開でご報告ください。

- 報告先: [Security Advisories](https://github.com/mitchi-0719/remotion-ai-studio/security/advisories/new)

## API キー・認証情報の取り扱い

- ElevenLabs 等の API キーは `.env` ファイルやソースコードにハードコードしないでください。
- macOS では `pnpm elevenlabs:key:set`（macOS キーチェーン）、その他の OS では環境変数 `ELEVENLABS_API_KEY` を使用してください。
- `pnpm record:demo` で利用する `storageState` や認証情報を含む一時ファイルはリポジトリへコミットしないでください。
