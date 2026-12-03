# コントリビュート

`remotion-ai-studio` へのコントリビューションを歓迎します！バグ報告・機能提案・ドキュメント改善・共通コンポーネントの強化など、どのような形でも大歓迎です。

## バグ報告・機能提案

不具合は [GitHub Issues](https://github.com/mitchi-0719/remotion-ai-studio/issues) から報告してください。再現手順、期待する振る舞い、実際の結果を添えると確認しやすくなります。

## 共通コンポーネントの提案

[共通コンポーネント](https://mitchi-0719.github.io/remotion-ai-studio/shared-components/) で既存の部品を確認できます。新しい部品や改善案は [機能提案](https://github.com/mitchi-0719/remotion-ai-studio/issues/new?template=feature_request.yml) から送ってください。使いたい場面と、欲しい見た目・動きを書いてもらえると検討しやすくなります。

部品を追加する PR には、Studio の個別プレビュー、`docs/shared-components.md` の説明、`site/src/data/gallery.json` の見本を追加してください。

実装ファイルの JSDoc には、コンポーネントの用途と Props の単位・制約を短く書きます。使用例や比較は `docs/shared-components.md` に置き、GitHub と Astro で共用します。

<!-- site:internal -->

Pages のレイアウトと表示コンポーネントは `site/src/` にあります。既存部品の説明は Markdown を編集するとリファレンスとギャラリーの両方に反映されます。ギャラリーのローカル確認と公開手順は [共通コンポーネント](./docs/shared-components.md#公開ギャラリーの更新) にあります。

<!-- site:end -->

## 開発環境のセットアップ

```bash
git clone https://github.com/mitchi-0719/remotion-ai-studio.git
cd remotion-ai-studio
pnpm install
```

## 変更・PR のルール

作業ブランチは開発元の `develop` から作り、PR の送り先も `develop` にしてください。GitHub テンプレートから始めた場合も、開発元を fork して修正を作業ブランチに移せます。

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

<!-- site:internal -->

## リリース手順（メンテナー向け）

1. `develop` からリリース準備ブランチを作り、`CHANGELOG.md` の `[Unreleased]` を確認してからリリーススクリプトを実行する。`pnpm check` が通ると、バージョンと変更履歴を更新した準備コミットを作成し、`--push` を指定した場合は作業ブランチを push する。
   ```bash
   pnpm release patch --push   # または minor / major
   ```
2. 作業ブランチを PR で `develop` に取り込み、`develop` から `main` へマージする。
3. Actions の **Publish documentation and release** の成功を確認する。品質チェックと Pages の公開後に、バージョンタグの作成、テンプレートの配布、GitHub Release の作成が順に進む。`v0.*` はプレリリースとして公開する。

初回は開発元の **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定する。`main` 向け PR の `branch-policy` が公開元を確認する。設定を直したら失敗したチェックを再実行する。

`main` へのマージ後に公開が失敗した場合は、原因を直して **Publish documentation and release** の **Re-run failed jobs** を実行する。準備 PR やバージョン更新は繰り返さなくてよい。既存のタグがあれば、そのコミットから配布を再開する。

<!-- site:end -->
