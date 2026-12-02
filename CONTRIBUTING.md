# Contributing to Remotion AI Studio

`remotion-ai-studio` へのコントリビューションを歓迎します！バグ報告・機能提案・ドキュメント改善・共通コンポーネントの強化など、どのような形でも大歓迎です。

## 開発環境のセットアップ

```bash
git clone https://github.com/mitchi-0719/remotion-ai-studio.git
cd remotion-ai-studio
pnpm install
```

## 変更・PR のルール

1. **品質チェックをすべて通す**
   PR 作成前に必ず以下を実行し、エラー・フォーマット崩れがないことを確認してください：

   ```bash
   pnpm format
   pnpm check
   ```

   （`pnpm check` は `typecheck` / `lint` / `format:check` / `test` を一括実行します）

2. **動画間・共通パーツ間の依存ルール**
   - `src/videos/<slug>/` 同士での相互 import は禁止です。
   - `src/shared/` から `src/videos/` への import も禁止です。
   - 複数動画で再利用できるものは `src/shared/` へ切り出してください。既存コンポーネントの破壊的変更は避けてください。

3. **コミットメッセージ**
   [Conventional Commits](https://www.conventionalcommits.org/) 形式を推奨します（例: `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`, `test: ...`）。

4. **サードパーティ素材・ライセンス**
   - 商用利用制限のある音声（ElevenLabs Free プラン生成物など）や大容量の完成 MP4 ファイルを PR に含めないでください。

## リリース手順（メンテナー向け）

1. `CHANGELOG.md` の `[Unreleased]` に変更点が記載されていることを確認する。
2. リリーススクリプトを実行する（`pnpm check` 実行 → `package.json` / `CHANGELOG.md` 更新 → コミット & タグ作成）：
   ```bash
   pnpm release patch   # または minor / major
   ```
3. リモートへ push する（または `--push` オプションを付けて実行する）：
   ```bash
   git push origin HEAD --follow-tags
   ```
4. GitHub の Releases 画面で「Generate release notes」を実行し、リリースを公開する。
