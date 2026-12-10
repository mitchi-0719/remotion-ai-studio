# リリースノート

このプロジェクトの主要な変更履歴は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に基づいて記録します。
バージョニングは [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [Unreleased]

## [1.0.1] - 2026-12-10

### Security

- 2026年12月の Node.js セキュリティリリースに対応し、対応バージョンを 22.24.0 以降の 22 系、24.24.0 以降の 24 系、または 26.15.0 以降へ更新しました（依存パッケージの `undici` も修正版へ更新）。

## [1.0.0] - 2026-12-04

### Added

- GitHub Pages に制作ガイド、共通コンポーネントのギャラリー、リリースノートを追加。ギャラリーでは静止画・GIF・音源サンプルを確認できます。
- 共通コンポーネントに `BeforeAfter`、`CalloutCard`、`Checklist`、`MetricCard`、`QuoteCard`、`ShortcutKeys` を追加。サンプル用の BGM と効果音も追加しました。
- `pnpm tts` で、利用できる TTS エンジンのナレーションを一括生成できるようになりました。
- `main` に新しいバージョンが入ると、GitHub Pages の公開に続いて、タグ作成・テンプレート配布・GitHub Release の作成まで自動で進むようになりました。

### Changed

- サンプル動画 `StudioIntro` をシーンごとに分割し、Studio のプレビュー登録を整理しました。
- 同梱ナレーションを AivisSpeech に揃え、`NarrationCue` のプレビューも同梱音源で再生できるようにしました。VOICEVOX 版は音源を生成して切り替えられます。
- 同梱音源の出典と利用条件を、独立したライセンスガイドにまとめました。
- 対応する Node.js を 22.23.4 以降の 22 系、または 24 以降に更新しました。

## [0.1.0] - 2026-12-03

### Added

- 配布専用テンプレートと、バージョンタグを起点とする自動配布
- ユニットテスト（`node --test`）と一括検証コマンド `pnpm check`
- GitHub Issue / PR テンプレート、リリースノート自動生成設定（`.github/release.yml`）
- バージョン更新・タグ作成を自動化する `pnpm release` スクリプト
- `@remotion/google-fonts`（Noto Sans JP）の組み込み

### Changed

- Git LFS 管理対象を `out/` 配下の大容量動画のみに限定し、軽量音源・GIF を通常 Git 管理へ変更
- `scripts/` 配下の Windows 対応および入力バリデーション強化
- `README.md` に 3 TTS エンジンのインライン比較動画プレイヤーを追加

### Removed

- 非商用制限のある ElevenLabs 生成サンプル音声および大容量サンプル MP4 の同梱を廃止

### 初回配布に含まれる機能

### Added

- マルチ動画 Remotion ワークスペースの基本構成（`src/videos/`, `src/shared/`, `src/Root.tsx`）
- 共通コンポーネント・フック・Zod スキーマ・テーマプリセット
- VOICEVOX / AivisSpeech / ElevenLabs 共通ナレーション生成 CLI（`pnpm tts:*`）
- Playwright + ffmpeg 操作デモ自動録画ランナー（`pnpm record:demo`）
- サンプル動画 `StudioIntro` および各種ドキュメント・AI エージェント向けスキル

[Unreleased]: https://github.com/mitchi-0719/remotion-ai-studio/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/mitchi-0719/remotion-ai-studio/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/mitchi-0719/remotion-ai-studio/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/mitchi-0719/remotion-ai-studio/releases/tag/v0.1.0
