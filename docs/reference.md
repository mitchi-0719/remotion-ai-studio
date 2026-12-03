# リファレンス（環境・コマンド・ディレクトリ・LFS・ライセンス）

`remotion-ai-studio` の動作環境、全コマンド一覧、ディレクトリ構成、Git LFS 運用、サードパーティ規約の詳細リファレンスです。

---

## 動作環境・前提ツール

- **Node.js**: v22 以上。Astro ドキュメントのビルドには v22.23.4 以上が必要です。
- **pnpm**: v9 以上。リポジトリの指定バージョンは `package.json` の `packageManager` を参照してください。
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
| `pnpm elevenlabs:key:clear`                | macOS キーチェーンに保存した ElevenLabs API キーを削除    |
| `pnpm elevenlabs <subcommand>`             | ElevenLabs 公式 CLI（効果音 SFX・Voice 検索・残高確認等） |

---

<!-- site:internal -->

## 開発・公開コマンド

| コマンド                                             | 用途                                                            |
| ---------------------------------------------------- | --------------------------------------------------------------- |
| `pnpm docs:dev`                                      | GitHub Pages と同じ公式ドキュメントをローカルで表示             |
| `pnpm docs:build`                                    | 公式ドキュメントとプレビューを `build/docs/` に生成             |
| `pnpm gallery:build`                                 | 共通部品の静止画・GIF・試聴音源を `build/gallery/media/` に生成 |
| `node scripts/generate-common-audio.mjs`             | 同梱の共通効果音・BGM のうち追加音源18点を再生成                |
| `pnpm format` / `pnpm lint:fix`                      | 整形・Lint の自動修正                                           |
| `pnpm upgrade`                                       | Remotion 関連パッケージを更新                                   |
| `pnpm voicevox:gen <narration.json>`                 | `pnpm tts:voicevox` の互換エイリアス                            |
| `pnpm typecheck` / `pnpm lint` / `pnpm format:check` | 型チェック・Lint・フォーマット確認                              |
| `pnpm test`                                          | スクリプト群のユニットテスト実行                                |
| `pnpm check`                                         | 上記チェック・テストを一括実行（ローカル・CI 共通）             |
| `pnpm release <patch\|minor\|major>`                 | バージョン更新・`CHANGELOG.md` 反映・リリースコミット＆タグ作成 |

<!-- site:end -->

<!-- site:internal -->

## ディレクトリ構成

```text
remotion-ai-studio/
├── AGENTS.md                 # AI エージェント共通ルール
├── CONTRIBUTING.md           # GitHub と Astro で共用する参加ガイド
├── .agents/skills/           # 制作スキル（.claude/skills からリンク）
├── .github/workflows/        # CI、GitHub Pages 公開、配布テンプレート更新
├── docs/                     # ユーザー・AI 向け Markdown と資料画像
│   ├── index.md              # ドキュメントトップ
│   ├── workflow.md           # 動画制作ワークフロー
│   ├── tts-setup.md          # 音声合成の設定と使い方
│   ├── shared-components.md  # 部品・Props・試聴サンプルの説明
│   ├── github-template.md    # テンプレートの作成・更新方法
│   └── reference.md          # 本ファイル
├── site/                     # Astro の利用者向けドキュメントサイト
│   ├── astro.config.mjs      # ローカルと GitHub Pages のパス・出力設定
│   ├── public/               # favicon などのサイト用素材
│   └── src/
│       ├── pages/           # トップ、ガイド、共通コンポーネント一覧と詳細
│       ├── layouts/         # ナビゲーションと目次の共通レイアウト
│       ├── components/      # Markdown 表示とプレビュー
│       ├── data/            # gallery.json（掲載順と素材の生成設定）
│       ├── lib/             # Markdown・プレビューデータの読み込み
│       └── styles/          # ドキュメントのスタイル
├── scripts/                  # 制作・開発用 CLI
│   ├── new-video.mjs         # 動画の雛形生成
│   ├── render.mjs            # 本番・試作の書き出し
│   ├── demo-recorder/        # Playwright + ffmpeg による操作デモ撮影
│   ├── tts/                  # ナレーション合成
│   ├── elevenlabs/           # ElevenLabs 公式 CLI とキーチェーン連携
│   ├── generate-common-audio.mjs # 共通 BGM・効果音の再生成
│   ├── gallery/              # Remotion による静止画・GIF の自動生成
│   ├── docs/                 # ドキュメントのビルドとローカル配信
│   └── release.mjs           # リリースコミット・タグ作成
├── public/                   # Remotion が staticFile() で参照する素材
│   ├── common/               # 共通の BGM（bgm/）と効果音（sfx/）
│   └── <video-slug>/          # 動画固有の素材（narration/<service>/、demo-*.mp4 等）
├── build/                    # 自動生成される Git 管理外の出力
│   ├── gallery/media/        # 共通部品の静止画・GIF・試聴音源
│   ├── docs-assets/          # Astro のビルドに渡す静的ファイル
│   ├── docs/                # GitHub Pages 用の静的サイト
│   └── docs-local/          # ローカル配信用の静的サイト
├── out/                      # 完成動画の出力先（該当する動画形式は Git LFS）
│   └── <video-slug>/tmp/      # 試作・テスト書き出し（Git 管理外）
└── src/
    ├── index.ts              # Remotion のエントリーポイント
    ├── Root.tsx              # 動画とプレビューの登録を集約
    ├── previews/             # SharedPreview フォルダと組み合わせ見本を登録
    ├── shared/               # 複数動画で使い回す共通部品（@shared/*）
    │   ├── components/       # 共通コンポーネントと各部品の個別プレビュー
    │   ├── hooks/            # フレームベースのアニメーション
    │   ├── schemas/          # 音声・デモカメラなどの共通スキーマ
    │   ├── theme/            # 配色・フォント・解像度プリセット
    │   └── utils/            # 秒数からフレームへの変換など
    └── videos/               # 動画ごとのコード（@videos/*）
        └── <video-slug>/      # index.tsx、schema.ts、scenes/ など
```

---

<!-- site:end -->

動画別のコードは `src/videos/<slug>/`、素材は `public/<slug>/`、書き出しは `out/<slug>/` にあります。

## GitHub + Git LFS での動画管理について

`.gitattributes` では、**`out/` 配下の `.mp4`、`.mov`、`.webm`、`.mkv`、`.m4v`、`.avi`** をファイルサイズにかかわらず Git LFS の対象にしています。対象の動画を Git で管理する場合は、最初に `git lfs install --local` を実行してください。

共通の BGM・SE やテンプレート用の軽量な音声・プレビュー GIF は通常の Git 管理としています。[配布用テンプレート](https://github.com/mitchi-0719/remotion-ai-studio-template) には `out/` が含まれないため、複製直後のサンプル再生に Git LFS は不要です。[テンプレートの更新手順](./github-template.md) も参照してください。

### 運用のポイント（GitHub LFS の容量制限対策）

- **無料枠の上限**: プランごとのストレージとダウンロード帯域幅は [GitHub の Git LFS 課金ガイド](https://docs.github.com/en/billing/concepts/product-billing/git-lfs#free-use-of-git-lfs) を参照してください。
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
