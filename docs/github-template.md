# GitHub テンプレートの運用

[配布用リポジトリ](https://github.com/mitchi-0719/remotion-ai-studio-template) の **Use this template** で、独自の動画制作リポジトリを作成できます。

GitHub は既定ブランチのファイルを一式コピーします。**Include all branches** を選ぶと全ブランチが対象になります。開発元で設定したブランチ保護やリポジトリ単位のルールセットはコピー対象外です。作成先が組織に属する場合、その組織のルールセットが適用されることがあります。[GitHub テンプレートの仕様](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)

<!-- site:internal -->

## 配布の仕組み（メンテナー向け）

開発元の `main` を更新すると、GitHub Actions の **Publish documentation and release** が品質チェックとドキュメントの公開を実行します。`package.json` のバージョンに対応する GitHub Release が公開済みなら配布を省略し、未公開ならタグを用意して配布を進めます。準備手順は [コントリビューションガイド](../CONTRIBUTING.md#リリース手順メンテナー向け) にあります。

Actions はタグのファイルを `git archive` で書き出します。`.gitattributes` の `export-ignore` により、`.github/` と `out/` が除外されます。配布先の `main` と同名の配布タグを同時に更新し、開発元で GitHub Release を公開します。タグと内容が一致していれば失敗した実行を再実行できます。

配布用リポジトリの更新には、配布先に登録した書き込み可能なデプロイキーを使います。秘密鍵は開発元の Actions シークレット `TEMPLATE_DEPLOY_KEY` に登録します。Issue・PR は開発元で受け付けます。[配布用リポジトリ](https://github.com/mitchi-0719/remotion-ai-studio-template)

<!-- site:end -->

## 作成済みのリポジトリに更新を取り込む

GitHub のテンプレートは作成時点のスナップショットです。作成後の更新は自動配信されず、開発元とコミット履歴も共有しません。

独立した動画制作リポジトリでは、利用開始時の配布タグを記録しておき、必要な更新を作業ブランチで取り込む運用を推奨します。配布用リポジトリに旧版と新版のタグがある場合は、作業ツリーをクリーンにして次のように差分を適用できます。例のタグは、利用開始時と取り込みたい配布バージョンのタグに置き換えてください。

```bash
git switch -c update/template
git fetch --no-tags https://github.com/mitchi-0719/remotion-ai-studio-template refs/tags/v1.0.0:refs/template/old refs/tags/v1.1.0:refs/template/new
git diff --binary refs/template/old refs/template/new | git apply --3way
```

競合が出た場合は、自分の動画や設定に合わせて解消してください。`git diff --cached` で差分を確認し、`pnpm check` を通してからコミットします。すでに開発元から直接作成したリポジトリでは、当時の版が分かれば同様に差分を取り込めます。版が分からない場合は、リリースノートから必要な変更を選んで取り込んでください。
