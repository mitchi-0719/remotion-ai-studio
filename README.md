# Remotion AI Studio

AI コーディングエージェント（**Antigravity / Codex / Claude Code** 等）が動画の土台を作り、人間が **Remotion Studio** の GUI で微調整して仕上げる **Remotion 動画制作テンプレート** です。

**[公式ドキュメント](https://mitchi-0719.github.io/remotion-ai-studio/)** に、セットアップ、動画制作、音声合成の手順をまとめています。[共通コンポーネント](https://mitchi-0719.github.io/remotion-ai-studio/shared-components/) では、構造や Props と一緒に見本を確認できます。

ドキュメントを手元で確認するには、依存関係をインストールして `pnpm docs:dev` を実行し、[ローカルプレビュー](http://127.0.0.1:4174/) を開きます。

![Remotion AI Studio Demo Preview](./docs/assets/studio-intro-preview.gif)

## サンプル動画（`StudioIntro`・29.5秒・音声付き）

サンプルのナレーション・効果音・BGMはすべてAIで生成しています。

> ※ ElevenLabs 版の音声ファイル（`.mp3`）は利用規約（Free プラン非商用限定）への配慮からリポジトリには同梱していません。VOICEVOX / AivisSpeech 版の音声は同梱しているため、クローン直後から再生・書き出しが可能です。

<details>
<summary>VOICEVOX Nemo 版を再生</summary>

https://github.com/user-attachments/assets/1bfeb27e-544a-4983-92f8-5e3dfa81a858

</details>

<details>
<summary>AivisSpeech 版を再生</summary>

https://github.com/user-attachments/assets/7024adfd-2a5c-4af7-87fd-995de544e76e

</details>

<details>
<summary>ElevenLabs 版を再生（非商用デモ）</summary>

https://github.com/user-attachments/assets/00b42692-6911-4851-a382-3fc984c00e60

</details>

## 主な特徴

- **マルチ動画管理**: 1 リポジトリで複数動画（`src/videos/<slug>/`）を独立管理（ESLint で動画間の誤 import を自動防止）
- **GUI 編集前提の設計**: `zod` によりテロップ・秒数・色・ズーム座標を Remotion Studio 上で調整＆コードへ保存可能
- **3 大 TTS エンジン比較**: 共通の `narration.json` から **VOICEVOX / AivisSpeech / ElevenLabs** をサービス別出力で比較可能
- **操作デモ自動撮影**: Playwright + ffmpeg で再現可能な Web アプリ操作デモ MP4 を撮影可能
- **主要 AI エージェント標準対応**: `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` および `.agents/skills/` を同梱

## クイックスタート

GitHub で自分の動画制作リポジトリを作るには、配布用リポジトリで **Use this template** を選びます。[Remotion AI Studio テンプレート](https://github.com/mitchi-0719/remotion-ai-studio-template)

### ローカルで試す

**前提**: Node.js v22+ / pnpm v9+ / ffmpeg（詳細は [docs/reference.md](./docs/reference.md)）

```bash
git clone https://github.com/mitchi-0719/remotion-ai-studio.git
cd remotion-ai-studio
pnpm install
pnpm dev
```

新しい動画の雛形を生成すると、動画の `index.tsx` に Folder と Composition が作られます。表示された import と登録コンポーネントを `src/Root.tsx` に追加します。

```bash
pnpm new:video my-product
```

AI エージェント向け外部公式スキル（`remotion-dev/skills` 等）を導入する場合は `pnpm skills:install` を実行してください。

## 音声合成（TTS）を使う場合

ナレーション音声を付ける場合は、用途に合わせて **VOICEVOX / VOICEVOX Nemo**・**AivisSpeech**・**ElevenLabs** のいずれか（または複数）を用意します。

- **VOICEVOX / Nemo**（ローカル無料・テンポ重視）: アプリを起動して `pnpm tts:voicevox`
- **AivisSpeech**（ローカル無料・自然な抑揚）: アプリを起動して `pnpm tts:aivis`
- **ElevenLabs**（クラウド API・多言語・SFX 生成）: API キーを設定して `pnpm tts:elevenlabs`

👉 詳しいインストール手順・API キー設定・聞き比べ方法は **[音声合成（TTS）セットアップガイド](./docs/tts-setup.md)** を参照してください。

## リポジトリ内の資料

バグ報告・機能提案・本体への PR は開発元で受け付けます。PR は開発元を fork して `develop` に送ってください。[Issue](https://github.com/mitchi-0719/remotion-ai-studio/issues) · [コントリビューションガイド](https://github.com/mitchi-0719/remotion-ai-studio/blob/develop/.github/CONTRIBUTING.md) · [テンプレートの更新手順](./docs/github-template.md)

| ドキュメント                                                                                              | 内容                                                               |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [docs/workflow.md](./docs/workflow.md)                                                                    | 動画制作の標準フロー・AI エージェント活用ガイド・プロンプト例      |
| [docs/tts-setup.md](./docs/tts-setup.md)                                                                  | VOICEVOX / AivisSpeech / ElevenLabs のセットアップ・比較書き出し   |
| [docs/shared-components.md](./docs/shared-components.md)                                                  | `@shared/index` 共通コンポーネント・Zod スキーマ リファレンス      |
| [docs/reference.md](./docs/reference.md)                                                                  | 動作環境・全コマンド一覧・ディレクトリ構成・Git LFS 運用・規約詳細 |
| [CHANGELOG.md](./CHANGELOG.md)                                                                            | バージョンごとの変更履歴                                           |
| [CONTRIBUTING.md](https://github.com/mitchi-0719/remotion-ai-studio/blob/develop/.github/CONTRIBUTING.md) | コントリビューション・リリース手順                                 |
| [SECURITY.md](./SECURITY.md)                                                                              | セキュリティポリシー・API キー管理方針                             |

## ライセンス

- 本リポジトリのコード・自作スキル: [MIT License](./LICENSE)
- Remotion（`@remotion/*`）: [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)（個人・3名以下の組織は無料）
- サードパーティ音声・外部スキルの詳細は [docs/reference.md](./docs/reference.md#ライセンス--サードパーティ規約) を参照してください。
