# Remotion Studio

複数のプロモーション動画・操作解説動画を、共通コンポーネント・音声合成基盤・AI エージェント向けスキル込みで効率よく制作・管理するための **Remotion 動画制作ワークスペース** です。

AI コーディングエージェント（**Antigravity / Codex / Claude Code**）が動画の土台を生成し、人間が **Remotion Studio** 上でテロップ・配色・秒数・カメラ焦点を GUI で微調整して仕上げる運用を前提としています。

![Remotion Studio Demo Preview](./docs/assets/studio-intro-preview.gif)

**サンプルプロジェクト（`StudioIntro`・1920×1080 / 30fps / 29.5秒・自作 BGM & SE 付き）**

- ソース＆共通台本: [`src/videos/studio-intro/`](./src/videos/studio-intro/)
- 同梱ナレーション音声: `public/studio-intro/narration/voicevox/`・`public/studio-intro/narration/aivis/`（そのまま `pnpm dev` / `pnpm render` で再生・書き出し可能）

> ※ ElevenLabs 版の音声ファイル（`.mp3`）は利用規約（Free プラン非商用限定）への配慮からリポジトリには同梱せず削除しています。以下の動画プレイヤーで音声・仕上がりの比較をご確認いただけます。

<details>
<summary>VOICEVOX Nemo 版を再生（29.5秒・音声付き）</summary>

https://github.com/user-attachments/assets/02465880-dab7-4b34-a793-49711881995c

</details>

<details>
<summary>AivisSpeech 版を再生（29.5秒・音声付き）</summary>

https://github.com/user-attachments/assets/4caa3fad-84ea-426f-bb41-bc253f5d9511

</details>

<details>
<summary>ElevenLabs 版を再生（非商用デモ / elevenlabs.io）</summary>

https://github.com/user-attachments/assets/e0691997-2943-44dd-875a-775b5f48991e

</details>

- ローカルで比較 MP4 を書き出す例:
  ```bash
  pnpm render StudioIntro --tts voicevox
  pnpm render StudioIntro --tts aivis
  # ElevenLabs 版を試す場合は先に音声を生成してから書き出し:
  # pnpm tts:elevenlabs src/videos/studio-intro/narration.json && pnpm render StudioIntro --tts elevenlabs
  ```

## 主な特徴

- **マルチ動画管理**: 1 リポジトリで複数案件の動画（`src/videos/<slug>/`）を独立管理（ESLint で動画間の誤 import を自動防止）
- **GUI 編集前提の設計**: `zod` + `@remotion/zod-types` により、テロップ・秒数・色・ズーム座標を Remotion Studio 上で調整＆コードへ保存可能
- **3 大 TTS エンジン対応＆比較書き出し**: 共通の `narration.json` から **VOICEVOX / AivisSpeech / ElevenLabs** の音声をサービス別ディレクトリへ出力し、`<動画ID>_<サービス名>.mp4` で比較書き出し可能
- **Web アプリ操作デモの自動撮影**: Playwright + ffmpeg で再現可能な高画質デモ MP4 を撮影可能
- **主要 AI エージェント標準対応**: `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` および `.agents/skills/`（`.claude/skills` へリンク済み）により、クローン直後から Antigravity・Codex・Claude Code すべてで同じスキルが動作

---

## 動作環境・前提ツール

- **Node.js**: v22 以上推奨
- **pnpm**: v9 以上推奨
- **ffmpeg / ffprobe**: 音声変換・実測秒数計測・デモ動画変換に使用（macOS: `brew install ffmpeg`）
- **Git LFS**: 完成動画（`out/**/*.mp4` 等）を管理する場合に使用（macOS: `brew install git-lfs`）
- **Playwright Chromium**（操作デモ撮影を使う場合のみ）: `pnpm install` 後に `pnpm exec playwright install chromium` で導入

---

## セットアップ

### 1. リポジトリの取得と依存インストール

```bash
git clone <repository-url>
cd remotion-studio
git lfs install --local
pnpm install
```

> **Windows で Claude Code を使う場合**: `.claude/skills` のシンボリックリンクを有効にするため `git clone -c core.symlinks=true <repository-url>` を推奨します（macOS / Linux では通常の `git clone` でそのまま動作します）。

### 2. 外部 AI スキルの導入（任意・AI エージェント利用時）

ライセンス管理のため、以下の外部公式スキルは本リポジトリには直接同梱していません。AI エージェントと組み合わせて使う場合は、以下のコマンドで各自導入できます：

- **Remotion 公式スキル**: [remotion-dev/skills](https://github.com/remotion-dev/skills)（`remotion-best-practices`）
- **ElevenLabs 公式スキル**: [elevenlabs/skills](https://github.com/elevenlabs/skills)（`text-to-speech` / `sound-effects` 等・MIT）

```bash
pnpm skills:install
```

### 3. Remotion Studio を起動して動作確認

```bash
pnpm dev
```

ブラウザで Remotion Studio が開き、サンプル動画（`StudioIntro`）や共通コンポーネントプレビュー（`SharedTitleCard`）を確認・編集できます。

### 4. 音声合成（TTS）のセットアップ（任意）

VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs を使う場合は、利用するエンジン分だけ [docs/tts-setup.md](./docs/tts-setup.md) に沿ってセットアップしてください。

---

## 基本の使い方

### 新しい動画を追加する

1. 雛形を生成する（`slug` は **英小文字とハイフンのみ** `^[a-z]+(?:-[a-z]+)*$`）：
   ```bash
   pnpm new:video my-product
   ```
   `src/videos/my-product/`, `public/my-product/`, `out/my-product/` が自動作成されます。
2. ターミナルに表示される `<Folder>` / `<Composition>` スニペットを `src/Root.tsx` に追加する（Studio の保存ボタン 💾 に対応させるため、`defaultProps` はインライン記述）。
3. `@shared/index` の共通部品（[docs/shared-components.md](./docs/shared-components.md)）を使いつつ `schema.ts` / `index.tsx` / `scenes/` を編集する。

### ナレーション音声を生成・比較する

```bash
# VOICEVOX / AivisSpeech / ElevenLabs でサービス別ディレクトリへ一括生成
# （出力先: public/<slug>/narration/<voicevox|aivis|elevenlabs>/*.mp3）
pnpm tts:voicevox src/videos/<slug>/narration.json
pnpm tts:aivis src/videos/<slug>/narration.json
pnpm tts:elevenlabs src/videos/<slug>/narration.json
```

### 動画を書き出す

```bash
# 登録されている Composition ID 一覧を確認
pnpm compositions

# 試作書き出し（Git 管理外の out/<slug>/tmp/<CompositionId>_<tts>-<timestamp>.mp4 へ出力）
pnpm render:draft <CompositionId> --tts elevenlabs

# 本番書き出し（Git LFS 管理対象の out/<slug>/<CompositionId>_<tts>.mp4 へ出力）
pnpm render <CompositionId> --tts elevenlabs

# 静止画（サムネイル等）を書き出し
pnpm still <CompositionId> out/<slug>/thumb.png
```

---

## コマンド一覧

| コマンド                                             | 用途                                                            |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| `pnpm dev`                                           | Remotion Studio（プレビュー・GUI 編集画面）を起動               |
| `pnpm new:video <slug>`                              | 新規動画の雛形を作成（`slug` は英小文字とハイフンのみ）         |
| `pnpm compositions`                                  | 登録済み Composition ID 一覧を表示                              |
| `pnpm render:draft <Id> [--tts <service>]`           | 試作 MP4 を `out/<slug>/tmp/` へ書き出し                        |
| `pnpm render <Id> [--tts <service>]`                 | 本番 MP4 を `out/<slug>/` へ書き出し                            |
| `pnpm still <Id> <out.png>`                          | 静止画（サムネイル等）を書き出し                                |
| `pnpm record:demo <scenario.mjs> --frames`           | Playwright シナリオから操作デモ MP4 を撮影                      |
| `pnpm tts:voicevox <narration.json>`                 | VOICEVOX / Nemo でナレーション一括生成                          |
| `pnpm tts:aivis <narration.json>`                    | AivisSpeech でナレーション一括生成                              |
| `pnpm tts:elevenlabs <narration.json>`               | ElevenLabs でナレーション一括生成                               |
| `pnpm elevenlabs:key:set`                            | ElevenLabs API キーを macOS キーチェーンへ登録（`.env` 不要）   |
| `pnpm elevenlabs <subcommand>`                       | ElevenLabs 公式 CLI（効果音 SFX・Voice 検索・残高確認等）       |
| `pnpm typecheck` / `pnpm lint` / `pnpm format:check` | 型チェック・Lint・フォーマット確認                              |
| `pnpm test`                                          | スクリプト群のユニットテスト実行                                |
| `pnpm check`                                         | 上記チェック・テストを一括実行（ローカル・CI 共通）             |
| `pnpm release <patch\|minor\|major>`                 | バージョン更新・`CHANGELOG.md` 反映・リリースコミット＆タグ作成 |

---

## AI エージェントでの利用

このリポジトリは **Antigravity**・**Codex CLI**・**Claude Code** すべてに対応しています。リポジトリを開いてそのまま自然言語で動画制作を依頼できます。

- ルール定義: `AGENTS.md`（`GEMINI.md` / `CLAUDE.md` から共通参照）
- スキル定義: `.agents/skills/`（Claude Code 用に `.claude/skills` からシンボリックリンク）

具体的な制作フローやプロンプト例は [docs/workflow.md](./docs/workflow.md) を参照してください。

---

## ドキュメント

- [docs/tts-setup.md](./docs/tts-setup.md) — VOICEVOX / AivisSpeech / ElevenLabs のセットアップ・比較書き出しガイド
- [docs/workflow.md](./docs/workflow.md) — 動画制作の標準フロー・AI エージェント活用ガイド・プロンプト例
- [docs/shared-components.md](./docs/shared-components.md) — `@shared/index` 共通コンポーネント・Zod スキーマ リファレンス
- [AGENTS.md](./AGENTS.md) — AI エージェント向け実装規約・禁止事項
- [CHANGELOG.md](./CHANGELOG.md) — バージョンごとの変更履歴
- [CONTRIBUTING.md](./CONTRIBUTING.md) — コントリビューション・リリース手順
- [SECURITY.md](./SECURITY.md) — セキュリティポリシー・API キー管理方針

---

## ディレクトリ構成

```text
remotion-studio/
├── AGENTS.md               # AI エージェント共通ルール（GEMINI.md / CLAUDE.md から参照）
├── .agents/skills/         # Antigravity / Codex 共通スキル（.claude/skills からリンク）
├── docs/                   # ユーザー・AI 向けドキュメント
│   ├── tts-setup.md        # 音声合成セットアップガイド
│   ├── workflow.md         # 制作ワークフロー & AI 活用ガイド
│   └── shared-components.md# 共通コンポーネント・スキーマ リファレンス
├── scripts/                # 制作補助スクリプト
│   ├── new-video.mjs       # 新規動画の雛形生成 (pnpm new:video)
│   ├── render.mjs          # 本番/試作の書き出しラッパー (pnpm render / render:draft)
│   ├── demo-recorder/      # Playwright + ffmpeg によるデモ動画自動撮影共通基盤
│   ├── tts/                # VOICEVOX / AivisSpeech / ElevenLabs 共通ナレーション生成基盤
│   └── elevenlabs/         # ElevenLabs 公式 CLI 連携（macOS キーチェーン対応）
├── public/                 # 静的アセット（staticFile() で参照）
│   ├── common/             # 全動画共通のロゴ・BGM・SE など
│   └── <video-slug>/       # 動画固有のアセット（narration/<service>/*.mp3, demo-*.mp4 等）
├── out/                    # 出力先（<video-slug>/ 単位で管理）
│   └── <video-slug>/       # 完成動画の出力先（Git LFS 管理対象）
│       └── tmp/            # 試作レンダリング用（Git 管理外）
└── src/
    ├── index.ts            # エントリポイント
    ├── Root.tsx            # 全動画の Composition を <Folder> で整理して登録
    ├── shared/             # 複数動画で使い回す共通部品 (@shared/*)
    │   ├── components/     # Background, BadgePill, BgmTrack, BrowserFrame, DemoMediaSlot, FeatureGrid, LowerThird, NarrationCue, OutroCard, ProgressBar, SceneCaption, SfxCue, StepIndicator, Subtitle, TitleCard, ZoomCamera
    │   ├── hooks/          # useFadeInOut, useSpringPop
    │   ├── schemas/        # narrationEngineSchema, audioSettingsSchema, demoCameraSchema
    │   ├── theme/          # カラー・フォント・解像度プリセット (16:9 / 9:16 / 1:1)
    │   └── utils/          # sec() 秒→フレーム変換
    └── videos/             # 動画ごとのディレクトリ (@videos/*)
```

---

## GitHub + Git LFS での動画管理について

このリポジトリは `git lfs install --local` および `.gitattributes` により、**`out/` 配下の大容量レンダリング動画（`.mp4`, `.mov`, `.webm`, `.mkv`, `.m4v`, `.avi`）のみ** を Git LFS 管理対象としています。  
共通の BGM・SE やテンプレート用の軽量な音声・プレビュー GIF は通常の Git 管理としているため、GitHub の「Use this template」で複製した直後でも LFS 帯域を消費せずそのまま動作します。

### 運用のポイント（GitHub LFS の容量制限対策）

- **無料枠の上限**: GitHub Free の Git LFS は **ストレージ 1 GB / 帯域幅 1 GB（月）** までです（Pro は 2 GB / 2 GB）。
- **試作動画はコミットしない**: テスト書き出しは `out/<video-slug>/tmp/` に出力することで `.gitignore` により除外されます。
- **容量が増えてきた場合**: ソースコードと軽量な素材のみをリポジトリに残し、完成した `.mp4` は **GitHub Releases** の添付ファイルとして公開・保管する運用に切り替えるのもおすすめです（Releases は 1 ファイル最大 2 GB まで置けて LFS 枠を消費しません）。

---

## ライセンス & サードパーティ規約

- **本リポジトリのコード・自作スキル**: [MIT License](./LICENSE)
- **Remotion（`@remotion/*`）**: [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) に従います（個人および 3 名以下の組織は商用利用を含め無料、4 名以上の営利企業は Remotion Company License が必要です）。
- **外部 AI スキル**:
  - `remotion-dev/skills`（`remotion-best-practices`）は明示的な OSS ライセンスファイルが未設定のため本テンプレートでは再配布せず、`pnpm skills:install` で各自取得する構成としています。
  - `elevenlabs/skills` は MIT ライセンスで公開されています（同様に `pnpm skills:install` で取得可能です）。
- **音声合成エンジン / サービス**:
  - VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs で生成した音声・効果音の商用利用・クレジット表記は、各エンジン・話者モデル・プランの利用規約に従ってください（ElevenLabs の Free プラン生成物は非商用限定です）。
  - 同梱サンプル（`StudioIntro`）の BGM・SE は本リポジトリ内でプログラム生成したオリジナル音源（MIT）です。サンプルナレーション音声は **VOICEVOX Nemo（女声1）**・**AivisSpeech** で生成したものを同梱しています（ElevenLabs 音声は各自の API キー・プラン規約に従って生成してください）。
