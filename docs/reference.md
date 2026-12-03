# リファレンス（環境・コマンド・ディレクトリ・LFS・ライセンス）

`remotion-ai-studio` の動作環境、全コマンド一覧、ディレクトリ構成、Git LFS 運用、サードパーティ規約の詳細リファレンスです。

---

## 動作環境・前提ツール

- **Node.js**: v22 以上推奨
- **pnpm**: v9 以上推奨
- **ffmpeg / ffprobe**: 音声変換・実測秒数計測・デモ動画変換に使用（macOS: `brew install ffmpeg`）
- **Git LFS**: 完成動画（`out/**/*.mp4` 等）を管理する場合に使用（macOS: `brew install git-lfs`）
- **Playwright Chromium**（操作デモ撮影を使う場合のみ）: `pnpm install` 後に `pnpm exec playwright install chromium` で導入

<!-- site:internal -->

> **Windows で Claude Code を使う場合**: `.claude/skills` のシンボリックリンクを有効にするため `git clone -c core.symlinks=true <repository-url>` を推奨します（macOS / Linux では通常の `git clone` でそのまま動作します）。

---

## 外部 AI スキルの導入（任意）

ライセンス管理のため、以下の外部公式スキルは本リポジトリには直接同梱していません。AI エージェントと組み合わせて使う場合は、以下のコマンドで各自導入できます：

- **Remotion 公式スキル**: [remotion-dev/skills](https://github.com/remotion-dev/skills)（`remotion-best-practices`）
- **ElevenLabs 公式スキル**: [elevenlabs/skills](https://github.com/elevenlabs/skills)（`text-to-speech` / `sound-effects` 等・MIT）

```bash
pnpm skills:install
```

---

<!-- site:end -->

## コマンド一覧

| コマンド                                   | 用途                                                      |
| ------------------------------------------ | --------------------------------------------------------- |
| `pnpm dev`                                 | Remotion Studio（プレビュー・GUI 編集画面）を起動         |
| `pnpm new:video <slug>`                    | 新規動画の雛形を作成（`slug` は英小文字とハイフンのみ）   |
| `pnpm compositions`                        | 登録済み Composition ID 一覧を表示                        |
| `pnpm render:draft <Id> [--tts <service>]` | 試作 MP4 を `out/<slug>/tmp/` へ書き出し                  |
| `pnpm render <Id> [--tts <service>]`       | 本番 MP4 を `out/<slug>/` へ書き出し                      |
| `pnpm still <Id> <out.png>`                | 静止画（サムネイル等）を書き出し                          |
| `pnpm record:demo <scenario.mjs> --frames` | Playwright シナリオから操作デモ MP4 を撮影                |
| `pnpm tts <narration.json>`                | 設定済みの TTS でまとめて生成し、結果を表示               |
| `pnpm tts:voicevox <narration.json>`       | VOICEVOX / Nemo でナレーション一括生成                    |
| `pnpm tts:aivis <narration.json>`          | AivisSpeech でナレーション一括生成                        |
| `pnpm tts:elevenlabs <narration.json>`     | ElevenLabs でナレーション一括生成                         |
| `pnpm elevenlabs:key:set`                  | ElevenLabs API キーをキーチェーンへ登録（macOS）          |
| `pnpm elevenlabs <subcommand>`             | ElevenLabs 公式 CLI（効果音 SFX・Voice 検索・残高確認等） |

---

<!-- site:internal -->

## 開発・公開コマンド

| コマンド                                             | 用途                                                            |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| `pnpm docs:dev`                                      | GitHub Pages と同じ公式ドキュメントをローカルで表示             |
| `pnpm docs:build`                                    | 公式ドキュメントとギャラリーを `build/docs/` に生成             |
| `pnpm typecheck` / `pnpm lint` / `pnpm format:check` | 型チェック・Lint・フォーマット確認                              |
| `pnpm test`                                          | スクリプト群のユニットテスト実行                                |
| `pnpm check`                                         | 上記チェック・テストを一括実行（ローカル・CI 共通）             |
| `pnpm release <patch\|minor\|major>`                 | バージョン更新・`CHANGELOG.md` 反映・リリースコミット＆タグ作成 |

<!-- site:end -->

<!-- site:internal -->

## ディレクトリ構成

```text
remotion-ai-studio/
├── AGENTS.md               # AI エージェント共通ルール（GEMINI.md / CLAUDE.md から参照）
├── .agents/skills/         # Antigravity / Codex 共通スキル（.claude/skills からリンク）
├── docs/                   # ユーザー・AI 向けドキュメント
│   ├── workflow.md         # 制作ワークフロー & AI 活用ガイド
│   ├── tts-setup.md        # 音声合成セットアップガイド
│   ├── shared-components.md# 共通コンポーネント・スキーマ リファレンス
│   └── reference.md        # 本ファイル（コマンド・構成・LFS・ライセンス詳細）
├── scripts/                # 制作補助スクリプト
│   ├── new-video.mjs       # 新規動画の雛形生成 (pnpm new:video)
│   ├── render.mjs          # 本番/試作の書き出しラッパー (pnpm render / render:draft)
│   ├── release.mjs         # リリースコミット・タグ作成 (pnpm release)
│   ├── demo-recorder/      # Playwright + ffmpeg によるデモ動画自動撮影共通基盤
│   ├── tts/                # VOICEVOX / AivisSpeech / ElevenLabs 共通ナレーション生成基盤
│   └── elevenlabs/         # ElevenLabs 公式 CLI 連携（macOS キーチェーン対応）
├── public/                 # 静的アセット（staticFile() で参照）
│   ├── common/             # 全動画共通のアセット（bgm/、sfx/ など）
│   └── <video-slug>/       # 動画固有のアセット（narration/<service>/*.mp3, demo-*.mp4 等）
├── out/                    # 出力先（<video-slug>/ 単位で管理）
│   └── <video-slug>/       # 完成動画の出力先（Git LFS 管理対象）
│       └── tmp/            # 試作レンダリング用（Git 管理外）
└── src/
    ├── index.ts            # エントリポイント
    ├── Root.tsx            # 各動画とプレビューの登録コンポーネントを集約
    ├── previews/           # SharedPreview の Folder、Composition、見本
    ├── shared/             # 複数動画で使い回す共通部品 (@shared/*)
    │   ├── components/     # Background, BadgePill, BgmTrack, BrowserFrame, DemoMediaSlot, FeatureGrid, LowerThird, NarrationCue, OutroCard, ProgressBar, SceneCaption, SfxCue, StepIndicator, Subtitle, TitleCard, ZoomCamera
    │   ├── hooks/          # useFadeInOut, useSpringPop
    │   ├── schemas/        # narrationEngineSchema, audioSettingsSchema, demoCameraSchema
    │   ├── theme/          # カラー・フォント・解像度プリセット (16:9 / 9:16 / 1:1)
    │   └── utils/          # sec() 秒→フレーム変換
    └── videos/             # 動画ごとのディレクトリ (@videos/*)
        └── <video-slug>/   # index.tsx に Folder・Composition、scenes/ にシーン
```

---

<!-- site:end -->

動画別のコードは `src/videos/<slug>/`、素材は `public/<slug>/`、書き出しは `out/<slug>/` にあります。

## GitHub + Git LFS での動画管理について

このリポジトリは `git lfs install --local` および `.gitattributes` により、**`out/` 配下の大容量レンダリング動画（`.mp4`, `.mov`, `.webm`, `.mkv`, `.m4v`, `.avi`）のみ** を Git LFS 管理対象としています。  
共通の BGM・SE やテンプレート用の軽量な音声・プレビュー GIF は通常の Git 管理としています。[配布用テンプレート](https://github.com/mitchi-0719/remotion-ai-studio-template) には `out/` が含まれないため、複製直後のサンプル再生に Git LFS は不要です。[テンプレートの更新手順](./github-template.md) も参照してください。

### 運用のポイント（GitHub LFS の容量制限対策）

- **無料枠の上限**: GitHub Free の Git LFS は **ストレージ 1 GB / 帯域幅 1 GB（月）** までです（Pro は 2 GB / 2 GB）。
- **試作動画はコミットしない**: テスト書き出しは `out/<video-slug>/tmp/` に出力することで `.gitignore` により除外されます。
- **容量が増えてきた場合**: ソースコードと軽量な素材のみをリポジトリに残し、完成した `.mp4` は **GitHub Releases** の添付ファイルとして公開・保管する運用に切り替えるのもおすすめです（Releases は 1 ファイル最大 2 GB まで置けて LFS 枠を消費しません）。

---

## ライセンス & サードパーティ規約

- **本リポジトリのコード・自作スキル**: [MIT License](../LICENSE)
- **Remotion（`@remotion/*`）**: [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) に従います（個人および 3 名以下の組織は商用利用を含め無料、4 名以上の営利企業は Remotion Company License が必要です）。
- **外部 AI スキル**:
  - `remotion-dev/skills`（`remotion-best-practices`）は明示的な OSS ライセンスファイルが未設定のため本テンプレートでは再配布せず、`pnpm skills:install` で各自取得する構成としています。
  - `elevenlabs/skills` は MIT ライセンスで公開されています（同様に `pnpm skills:install` で取得可能です）。
- **音声合成エンジン / サービス**:
  - VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs で生成した音声・効果音の商用利用・クレジット表記は、各エンジン・話者モデル・プランの利用規約に従ってください（ElevenLabs の Free プラン生成物は非商用限定です）。
  - 同梱サンプルの音源はすべてAIで生成しています。BGM・SE はAIが作成した合成プログラムによるオリジナル音源（MIT）です。サンプルナレーション音声は **VOICEVOX Nemo（女声1）**・**AivisSpeech** で生成したものを同梱しています（ElevenLabs 音声は各自の API キー・プラン規約に従って生成してください）。
