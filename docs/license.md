# ライセンスと利用上の注意

## テンプレートを利用・配布するとき

- **本リポジトリのコード・自作スキル**は MIT ライセンスです。商用利用・改変・再配布ができ、改変したコードを公開する義務はありません。コードのコピーや実質的な部分を配布する場合は、著作権表示とライセンス文を残してください。コードは無保証で提供されます。[リポジトリの LICENSE](../LICENSE)
- **依存ライブラリ**にはそれぞれのライセンスが適用されます。テンプレートには依存の宣言が含まれ、利用者が依存ライブラリをインストールします。ライブラリを同梱したアプリやビルド成果物を配布する場合は、含まれる依存のライセンス文や著作権表示の要件を確認してください。
- **Remotion** には独自のライセンスが適用されます。個人や条件を満たす 3 人以下の組織は商用利用を含め無料です。チームや企業で利用する場合は、組織の規模や用途に応じた条件を確認してください。[Remotion ライセンス FAQ](https://www.remotion.dev/docs/license/faq)
- **FFmpeg** はローカルにインストールされたものをスクリプトから呼び出します。FFmpeg 自体を同梱して配布する場合は、ビルド構成に応じた LGPL・GPL などの条件を確認してください。[FFmpeg のライセンス](https://ffmpeg.org/legal.html)
- **外部 AI スキル**:
  - `remotion-dev/skills`（`remotion-best-practices`）は明示的な OSS ライセンスファイルが未設定のため本テンプレートでは再配布せず、`pnpm skills:install` で各自取得する構成としています。
  - `elevenlabs/skills` は MIT ライセンスで公開されています（同様に `pnpm skills:install` で取得可能です）。

## 同梱ナレーションのクレジット

- **AivisSpeech: にせ（ノーマル）** — `public/studio-intro/narration/aivis/` のサンプルナレーションに使用しています。モデル制作者は「にせ」、モデルのライセンスは ACML 1.0 です。このテンプレートには、サンプル動画やプレビューで再生するための生成済み MP3 を同梱しています。ACML 1.0 は、禁止用途に該当しない営利・非営利の利用を認めており、クレジット表記は任意です。[モデル配布ページ](https://hub.aivis-project.com/aivm-models/6d11c6c2-f4a4-4435-887e-23dd60f8b8dd) · [ACML 1.0](https://github.com/Aivis-Project/ACML/blob/master/ACML-1.0.md)

## 動画や音声を公開するとき

`public/` のサンプル音源はすべて AI で生成しています。BGM・SE はこのプロジェクトの合成プログラムで作成したオリジナル音源（MIT）です。サンプルナレーションは AivisSpeech で生成しています。README の VOICEVOX Nemo 版は公開デモです。

サンプルのナレーションを動画に使う場合や、自分で生成した音声を公開する場合は、使ったサービス・話者・モデル・プランの条件を確認してください。音源単体を素材として配布する場合は、その用途での配布条件も確認してください。

- **VOICEVOX** はクレジットを表記し、使用したキャラクターの利用規約も確認してください。**VOICEVOX Nemo** は商用利用が可能で、`VOICEVOX Nemo` のクレジット表記が必要です。[VOICEVOX 利用規約](https://voicevox.hiroshiba.jp/term/) · [VOICEVOX Nemo 利用規約](https://voicevox.hiroshiba.jp/nemo/term/)
- **AivisSpeech** の生成音声は、使用した音声モデルのライセンスに従います。商用利用の可否やクレジット表記の要否はモデルの配布ページで確認してください。[AivisSpeech FAQ](https://aivis-project.com/faq)
- **ElevenLabs** の無料プランで生成した音声は非商用に限られ、公開時はクレジット表記が必要です。商用利用する場合は、生成時のプランと適用条件を確認してください。[ElevenLabs のプランと利用条件](https://elevenlabs.io/docs/overview/administration/billing)
