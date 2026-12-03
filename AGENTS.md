# AGENTS.md

個人用のRemotion動画制作スタジオ（複数動画を1リポジトリで管理）。
AIが動画の土台を生成し、人間がRemotion Studio上でテロップ・色・尺を微調整する前提で運用する。

## コミュニケーション・作業方針

- 応答・コメント・テロップ文言のデフォルト言語は日本語。
- 新規動画を作る際は、実装前にシーン構成（秒数・画面内容・テロップ案）を提案して合意を取る。
- ユーザーが手動修正したテロップ文言や `defaultProps` の値は、明示的な指示がない限り上書きしない。
- パッケージマネージャーは `pnpm` を使用する。コード変更後は `pnpm typecheck`（`tsc --noEmit`）、`pnpm lint`、`pnpm format:check` で型エラー・ルール違反・フォーマット崩れがないことを確認する。

## ディレクトリ構成

- `src/Root.tsx`: 全動画のエントリーポイント。各動画の登録コンポーネントと共通プレビューを集約する。
- `src/videos/<video-slug>/`（エイリアス: `@videos/*`、`video-slug` は英小文字とハイフンのみ `^[a-z]+(?:-[a-z]+)*$`）: 動画ごとのコード。
  - `index.tsx`: タイムライン本体と `<Folder>`・`<Composition>` の登録
  - `schema.ts`: `zod` スキーマ定義
  - `scenes/`: 必要に応じてシーン単位のコンポーネントを分割
- `src/shared/`（エイリアス: `@shared/*`）: 複数動画で使い回す共通パーツ。
  - `components/`: 共通UI・音声・デモコンポーネント（`Background`, `BadgePill`, `BgmTrack`, `BrowserFrame`, `DemoMediaSlot`, `FeatureGrid`, `LowerThird`, `NarrationCue`, `OutroCard`, `ProgressBar`, `SceneCaption`, `SfxCue`, `StepIndicator`, `Subtitle`, `TitleCard`, `ZoomCamera`）
  - `hooks/`: 共通アニメーションフック（`useFadeInOut`, `useSpringPop` 等）
  - `schemas/`: 共通 Zod スキーマ（`narrationEngineSchema`, `audioSettingsSchema`, `demoCameraSchema`）
  - `theme/`: カラー・フォント・解像度プリセット（`THEME`, `VIDEO_PRESETS`, `DEFAULT_FPS`）
  - `utils/`: タイミング変換などのユーティリティ（`sec()` 等）
  - 新規作成の前に `src/shared/` に再利用できるコンポーネントがないか確認する。
- `public/common/`: 全動画共通のアセット（効果音は `sfx/`、BGM は `bgm/`）。
- `public/<video-slug>/`: 動画固有の録画MP4・画像・ロゴ。
- `scripts/`: 制作補助スクリプト（新規動画の雛形生成は `pnpm new:video <slug>`、操作デモ撮影は `pnpm record:demo <scenario.mjs>`、ナレーション生成は `pnpm tts:voicevox <script.json>` / `pnpm tts:aivis <script.json>` / `pnpm tts:elevenlabs <script.json>`、ElevenLabs 公式 CLI は `pnpm elevenlabs <subcommand>`、試作書き出しは `pnpm render:draft <CompositionId>`、本番書き出しは `pnpm render <CompositionId>`）。
- `docs/`: ユーザー・AI 向けドキュメント（`tts-setup.md`, `workflow.md`, `shared-components.md`）。
- `out/<video-slug>/`: 書き出し済みMP4（Git LFS で管理）。試作・テスト書き出しは Git 管理外の `out/<video-slug>/tmp/` へ出力する。
- `.agents/skills/record-demo-video/`: Web アプリの操作デモ動画素材の撮影・変換手順スキル（同梱）。
- `.agents/skills/narration-tts/`: VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs 共通のナレーション音声生成・尺設計スキル（同梱）。
- `.agents/skills/promo-video-craft/`: プロモ動画の構成設計・大量カード/ステップ図解の視認性・アニメーション原則スキル（同梱）。
- 外部公式スキル（未同梱・`pnpm skills:install` で各自導入）: `remotion-dev/skills`（`remotion-best-practices`）、`elevenlabs/skills`（`text-to-speech` / `sound-effects` 等）。

## スキル参照（Remotion ベストプラクティス・撮影・音声）

- Remotion の実装・編集・レンダリング・アップグレード等を行う際は、必ず `.agents/skills/remotion-best-practices/SKILL.md` を起点に該当トピックのリファレンス（配下の `remotion-*/REFERENCE.md`）を読み込んで従う。
  - 新規動画作成: `remotion-create/REFERENCE.md`
  - マークアップ・アニメーション・アセット: `remotion-markup/REFERENCE.md`
  - Studio 編集対応（Props / インタラクティビティ）: `remotion-interactivity/REFERENCE.md`
  - 字幕・テロップ: `remotion-captions/REFERENCE.md`
  - レンダリング・書き出し: `remotion-render/REFERENCE.md`
  - Studio 起動・操作: `remotion-studio/REFERENCE.md`
  - アップグレード: `remotion-upgrade/REFERENCE.md`
- Web アプリの操作デモ動画素材（`public/<video-slug>/demo-*.mp4`）を Playwright + ffmpeg で撮影・変換する際は、`.agents/skills/record-demo-video/SKILL.md` に従う。
- VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs で日本語ナレーション音声（`public/<video-slug>/narration/*.mp3`）を生成・尺設計する際は、`.agents/skills/narration-tts/SKILL.md` に従う。
- ElevenLabs 公式 CLI（`pnpm elevenlabs`）や SDK で TTS・効果音（SFX）・音楽等を扱う際は、該当する ElevenLabs 公式スキル（`text-to-speech` / `sound-effects` 等）に従う。
- プロモ動画の構成設計（冒頭フック・まとめ）、大量カードやステップ図解のレイアウト、Remotion アニメーションの細部（0f真っ白回避・横棒幅補間・ズーム焦点等）を整える際は、`.agents/skills/promo-video-craft/SKILL.md` に従う。

## 人間が編集しやすくするための設計ルール（必須）

- テロップ文言、各シーンの秒数、配色、ズームの焦点座標など「後から調整しそうな値」はハードコードせず、すべて `props` 経由にする。
- `schema.ts` で `zod` と `@remotion/zod-types`（`zColor`, `zTextarea` 等）を使い、Remotion Studio の Props パネルからGUI編集できるようにする。
- Remotion Studio の保存ボタン（💾）でコードへ書き戻せるよう、`<Composition>` の `defaultProps` は外部ファイル参照ではなくインラインのオブジェクトリテラルで記述する。

## Remotion 実装・デザイン規約

- Remotionの書き方は導入済みスキル（`remotion-best-practices` 等）に厳密に従う。
- CSS の `transition`、`@keyframes`、Tailwind の `animate-*` は使用禁止。すべての動きは `useCurrentFrame()`、`interpolate()`、`spring()` で制御する。
- デフォルト仕様は `1920x1080` / `30fps`（`VIDEO_PRESETS.landscape1080p`。縦動画 `vertical1080p` や正方形 `square1080p` など別指定がある場合を除く）。
- `public/` 配下のアセット参照には必ず `staticFile()` を使う。
- 日本語テキストは `THEME.fonts.sans`（必要に応じて `@remotion/google-fonts` の `Noto Sans JP` を追加導入）を使用し、画面上で潰れない文字サイズ・コントラスト・余白を確保する。
- 汎用的な紫グラデーションや単調なスライド構成を避け、対象アプリ本体のカラーパレットやトーンに合わせる。

## 禁止事項

- `src/videos/<video-slug>/` 同士で相互に import しない（共通パーツ・ロジックは必ず `src/shared/` へ切り出す）。また `src/shared/` から `src/videos/` への import も禁止（ESLint の `local/no-cross-video-imports` ルールで自動検証）。
- 案件固有の修正のついでに `src/shared/` の破壊的変更を行わない（変更時は影響範囲を先に共有する）。
