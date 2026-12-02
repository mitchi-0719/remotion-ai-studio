# Changelog

このプロジェクトの主要な変更履歴は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に基づいて記録します。
バージョニングは [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [Unreleased]

### Added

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

## [1.0.0] - 2026-12-02

### Added

- マルチ動画 Remotion ワークスペースの基本構成（`src/videos/`, `src/shared/`, `src/Root.tsx`）
- 共通コンポーネント・フック・Zod スキーマ・テーマプリセット
- VOICEVOX / AivisSpeech / ElevenLabs 共通ナレーション生成 CLI（`pnpm tts:*`）
- Playwright + ffmpeg 操作デモ自動録画ランナー（`pnpm record:demo`）
- サンプル動画 `StudioIntro` および各種ドキュメント・AI エージェント向けスキル

[Unreleased]: https://github.com/mitchi-0719/remotion-ai-studio/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/mitchi-0719/remotion-ai-studio/releases/tag/v1.0.0
