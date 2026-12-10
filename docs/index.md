# Remotion AI Studio

AI エージェントと作る、編集できる動画制作テンプレート。AI が Remotion のコードで土台を作り、Remotion Studio でテロップ・色・尺を調整して仕上げます。

![Remotion AI Studio のサンプル動画「AI と作る、プロダクト紹介動画。」](./assets/studio-intro-preview.gif)

## はじめに

- **何が作れるか見たい** · [共通コンポーネント](./shared-components.md) で背景、字幕、操作デモ、BGM・効果音の構造・設定・プレビューを確認する。
- **動画を1本作りたい** · [制作ワークフロー](./workflow.md) を見ながら、構成の相談から書き出しまで進める。
- **ナレーションを入れたい** · [音声合成のセットアップ](./tts-setup.md) で VOICEVOX、AivisSpeech、ElevenLabs の使い方を確認する。

## ローカルでサンプルを開く

Node.js 22.24.0 以降の 22 系、24.24.0 以降の 24 系、または 26.15.0 以降と、pnpm、ffmpeg を用意します。動画制作を始める場合は [配布用テンプレート](https://github.com/mitchi-0719/remotion-ai-studio-template) の **Use this template** から自分のリポジトリを作れます。

```bash
git clone https://github.com/mitchi-0719/remotion-ai-studio.git
cd remotion-ai-studio
pnpm install
pnpm dev
```

Remotion Studio で **Demo → StudioIntro** を開くとサンプル動画を再生できます。新しい動画を作る流れや書き出しコマンドは [制作ワークフロー](./workflow.md) にあります。

<!-- site:internal -->

## ドキュメントをローカルで見る

```bash
pnpm docs:dev
```

[localhost:4174](http://127.0.0.1:4174/) で公開版と同じドキュメントを確認できます。初回は共通コンポーネントの静止画・GIFも生成するため、起動まで数分かかる場合があります。Markdown の編集後はコマンドを再起動すると反映されます。共通部品の見た目や音源を変更したら、`pnpm docs:build` でギャラリーも再生成できます。

<!-- site:end -->

## 困ったとき

部品の要望やバグは [GitHub Issues](https://github.com/mitchi-0719/remotion-ai-studio/issues) で受け付けています。[コントリビュートガイド](../CONTRIBUTING.md) に提案や PR の手順をまとめています。
