# 共通コンポーネント

動画の背景、テロップ、操作デモ、音声に使える22個の部品です。動画コードでは `@shared/index` から読み込めます。画像・動画で一覧するには [共通コンポーネントのWebリファレンス](https://mitchi-0719.github.io/remotion-ai-studio/shared-components/) を開いてください。

`pnpm dev` で Remotion Studio を起動し、左側の **SharedPreview** から見本を選びます。下表のリンクは既定ポート（3000）で起動した Studio を開きます。右側の Props パネルで見本の文言や設定を試せます。登場アニメーションや音声は、再生するかタイムラインを移動して確認してください。

## 背景・タイトル・進行表示

| 部品            | 見た目と使いどころ                                                                                   | できること                                                                                                                                                | Studio プレビュー                                    |
| --------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `Background`    | 画面全体を覆う放射状グラデーション。点グリッドを重ねられる。複数シーンに共通の背景を敷くときに使う。 | `from` / `to` で色を調整し、`showGrid` でグリッドを切り替える。`children` に上に重ねる要素を渡せる。                                                      | [Background](http://localhost:3000/Background)       |
| `TitleCard`     | 大きなタイトルに、小さなバッジとサブコピーが順に現れる。動画や章の冒頭向け。                         | `title`、`subtitle`、`badge` を指定。中央揃え・左揃えや文字色、バッジ色を調整できる。                                                                     | [TitleCard](http://localhost:3000/TitleCard)         |
| `BadgePill`     | 角が丸い小さなラベル。カテゴリや「編集中」などの状態表示向け。                                       | `label`、文字サイズ、文字・背景・枠色、先頭のドットを調整。`delay` で登場を遅らせられる。                                                                 | [BadgePill](http://localhost:3000/BadgePill)         |
| `FeatureGrid`   | 見出し・説明を載せたカードが時間差で現れる。機能一覧やプラン比較向け。                               | 2〜4列に並べ、`activeIndex` で1枚または全件を強調。カードごとにバッジ、補足、強調色を指定できる。`startFrame` と `staggerFrames` で登場タイミングを調整。 | [FeatureGrid](http://localhost:3000/FeatureGrid)     |
| `StepIndicator` | 番号と文言付きのピルを矢印でつないだ横並びの表示。操作手順の現在地を示すときに使う。                 | `steps` と0始まりの `activeStepIndex` を渡すと、完了・現在・未完了の表示が変わる。見本のようにフレームから現在の番号を計算して切り替えられる。            | [StepIndicator](http://localhost:3000/StepIndicator) |
| `ProgressBar`   | 端から端へ伸びる細い横棒。動画全体や区間の進行度を表示する。                                         | `progress` を省略するとコンポジションの尺に沿って進む。区間の進行度を示すには `0`〜`1` の値を渡す。上下の配置、色、太さ、余白を変更できる。               | [ProgressBar](http://localhost:3000/ProgressBar)     |
| `OutroCard`     | サービス名・締めのコピー・CTA・URL・タグがまとまった終了カード。                                     | 各テキストと配色を選べる。表示したい項目だけ指定できる。                                                                                                  | [OutroCard](http://localhost:3000/OutroCard)         |

## 字幕・話者名・手順テロップ

| 部品           | 見た目と使いどころ                                                                       | できること                                                                 | Studio プレビュー                                  |
| -------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------- |
| `Subtitle`     | 画面下の中央に出る暗い半透明の字幕帯。ナレーションの字幕や短い補足向け。                 | `text` と `bottomOffset` を指定。表示区間の前後でフェードする。            | [Subtitle](http://localhost:3000/Subtitle)         |
| `LowerThird`   | 画面左下に出る色付きの縦ラインと、名前・肩書きのラベル。登壇者や話者の紹介向け。         | `name`、`role`、`accentColor` を指定。下から短くせり上がって表示される。   | [LowerThird](http://localhost:3000/LowerThird)     |
| `SceneCaption` | 色付きのステップバッジと説明が並ぶ下部カード。操作動画で手順と操作内容を示すときに使う。 | `stepLabel`、改行可能な `caption`、配色、登場までの `delay` を調整できる。 | [SceneCaption](http://localhost:3000/SceneCaption) |

## 操作画面・動画素材・カメラ

| 部品            | 見た目と使いどころ                                                                                 | できること                                                                                                                                                                              | Studio プレビュー                                    |
| --------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `BrowserFrame`  | 3色のウィンドウボタンと URL バーが付いた角丸のブラウザ枠。Web アプリの操作画面を見せるときに使う。 | 中に動画やモック UI を置ける。URL 表示、枠やヘッダーの配色、3D の傾き、拡大率、不透明度を調整できる。                                                                                   | [BrowserFrame](http://localhost:3000/BrowserFrame)   |
| `DemoMediaSlot` | 指定した動画を表示する領域。ファイルが空欄または見つからない場合は、渡した代替画面を表示する。     | `videoFile` と任意の `basePath` で `public/` 内の素材を指定。再生速度、ミュート、収め方（`contain` / `cover` / `fill`）を調整できる。見本は代替画面から始まり、Props で実動画を試せる。 | [DemoMediaSlot](http://localhost:3000/DemoMediaSlot) |
| `ZoomCamera`    | 映像や UI を指定箇所に向けて拡大し、元の倍率へ戻す。小さな操作対象を見せるときに使う。             | `focusX` / `focusY` は画面左上からのパーセント。倍率と拡大・縮小の開始フレームや尺を指定できる。`showHighlight` で注目枠を表示し、位置・幅・高さ・色を調整できる。                      | [ZoomCamera](http://localhost:3000/ZoomCamera)       |

## 解説・比較

| 部品           | 見た目と用途                                           | 構造と Props                                                                                                                    | Studio プレビュー                                  |
| -------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `MetricCard`   | 数字・単位・説明を大きく表示し、数値をカウントアップ。 | ラベルの下に数値と単位を表示します。`value`、`unit`、`label`、`accentColor`、カウントアップの `durationSec` を指定できます。    | [MetricCard](http://localhost:3000/MetricCard)     |
| `QuoteCard`    | 引用文と出典を読みやすく見せる引用カード。             | アクセントの縦線、引用本文、出典で構成します。`quote`、`attribution`、`accentColor` を指定できます。                            | [QuoteCard](http://localhost:3000/QuoteCard)       |
| `ShortcutKeys` | 操作デモでキーの組み合わせをキーキャップ表示。         | キーキャップを横に並べ、その下に操作名を表示します。`keys`、`label`、`accentColor` を指定できます。                             | [ShortcutKeys](http://localhost:3000/ShortcutKeys) |
| `CalloutCard`  | 補足・注意・成功を色とラベルで区別。                   | 補足・注意・完了のラベルに見出しと本文が続きます。`title`、`body`、`tone` を指定できます。                                      | [CalloutCard](http://localhost:3000/CalloutCard)   |
| `Checklist`    | 完了済みの項目を順番に表示するチェックリスト。         | 各行にチェックマークまたは空の丸を表示します。`items`、`accentColor`、完了表示の間隔 `intervalSec` を指定できます。             | [Checklist](http://localhost:3000/Checklist)       |
| `BeforeAfter`  | 変更前と変更後を並べて差を伝える比較カード。           | 変更前と変更後を同じカード内の2区画に表示します。`beforeLabel`、`before`、`afterLabel`、`after`、`accentColor` を指定できます。 | [BeforeAfter](http://localhost:3000/BeforeAfter)   |

## 音声

このリポジトリのナレーション・効果音・BGMはすべてAIで生成しています。ナレーションは音声合成、共通のBGMと効果音はAIが作成した合成プログラムによる音源です。

音声部品自体に画面表示はありません。見本のタイトルを目印に、Studio で再生して音を確認できます。

| 部品           | 聞こえ方と使いどころ                                               | できること                                                                                                                         | Studio プレビュー                                  |
| -------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `NarrationCue` | 指定位置から台詞が流れる。シーンの導入や説明を合わせるときに使う。 | `from` と音量を指定。音源は `src` で直接指定するか、`slug`・`engine`・`clip` で選べる。見本は同梱の AivisSpeech 音源で再生できる。 | [NarrationCue](http://localhost:3000/NarrationCue) |
| `SfxCue`       | 指定位置で短い音が一度鳴る。クリックや切り替えの強調向け。         | `src`、`from`、音量、再生区間の長さを指定。見本では既定で1秒の位置に効果音が入る。                                                 | [SfxCue](http://localhost:3000/SfxCue)             |
| `BgmTrack`     | 背景で音楽が流れ、冒頭と末尾で音量が変わる。                       | `src`、音量、ループの有無、フェードイン・アウトのフレーム数を指定できる。                                                          | [BgmTrack](http://localhost:3000/BgmTrack)         |

`NarrationCue` の見本で VOICEVOX 版を聞くには、エンジンを起動して `pnpm tts:voicevox src/videos/studio-intro/narration.json` を実行し、Props の `engine` を `voicevox` に切り替えます。

各音声部品の `enabled` は音声のオン・オフに使えます。`from` と `durationInFrames` はフレーム単位です。個別試聴の Props で表示される `startSec` は秒単位で、見本がフレームに変換します。

## 共通音源ライブラリ

効果音は `public/common/sfx/`、BGM は `public/common/bgm/` にあります。Studio の `SfxCue` には `common/sfx/`、`BgmTrack` には `common/bgm/` から始まるパスを `src` に入れると試聴できます。ギャラリーでも聞き比べられます。

| ファイル                | 用途                       |
| ----------------------- | -------------------------- |
| `sfx-pop.mp3`           | ボタンや選択の反応         |
| `bgm-studio-pulse.mp3`  | 操作デモ全体の背景音楽     |
| `sfx-tap.mp3`           | タップ                     |
| `sfx-tick.mp3`          | 短いチェック音             |
| `sfx-toggle.mp3`        | 設定の切り替え             |
| `sfx-confirm.mp3`       | 確認・成功                 |
| `sfx-error.mp3`         | エラー                     |
| `sfx-alert.mp3`         | 警告                       |
| `sfx-notification.mp3`  | 通知                       |
| `sfx-rise.mp3`          | 次の場面への上昇音         |
| `sfx-swipe.mp3`         | スワイプ                   |
| `sfx-impact.mp3`        | 強調・着地                 |
| `sfx-reveal.mp3`        | 登場・公開                 |
| `sfx-complete.mp3`      | 作業完了                   |
| `bgm-soft-focus.mp3`    | 穏やかな解説               |
| `bgm-steady-build.mp3`  | テンポのある手順紹介       |
| `bgm-bright-steps.mp3`  | 明るい操作デモ             |
| `bgm-night-grid.mp3`    | 落ち着いたテック系         |
| `bgm-warm-notes.mp3`    | 柔らかいナレーションの背景 |
| `bgm-closing-light.mp3` | 締め・エンディング         |

追加の18点を再生成するには `node scripts/generate-common-audio.mjs` を実行します（ffmpeg が必要です）。

## 組み合わせの見本

- [Cards](http://localhost:3000/Cards) はカードの強調に合わせてバッジを切り替えます。
- [Steps](http://localhost:3000/Steps) は手順表示と進捗バーを一緒に再生します。
- [Captions](http://localhost:3000/Captions) は同じ背景で字幕、話者名、手順テロップを3秒ずつ表示します。
- [Demo](http://localhost:3000/Demo) はブラウザ枠にデモ素材を入れて拡大します。既定ではハイライト枠をオフにしています。

## 共通 Zod スキーマ（`src/shared/schemas/`）

Remotion Studio の Props パネルから GUI 編集できる共通スキーマです。

- **`narrationEngineSchema`**: `z.enum(["voicevox", "aivis", "elevenlabs"])`
- **`audioSettingsSchema`**: `enableAudio`, `bgmVolume`, `sfxVolume`, `narrationVolume`, `narrationEngine`
- **`demoCameraSchema`**: `videoFile`, `zoomScale`, `focusX`, `focusY`, `showHighlight`, `playbackRate`

```ts
import { z } from "zod";
import { audioSettingsSchema, demoCameraSchema } from "@shared/index";

export const MyVideoSchema = z.object({
  ...audioSettingsSchema.shape,
  demo1: demoCameraSchema.describe("デモ① 設定"),
});
```

---

## フック・テーマ・ユーティリティ

- **フック（`src/shared/hooks/useMotion.ts`）**: `useFadeInOut`, `useSpringPop` 等
- **テーマ・プリセット（`src/shared/theme/`）**:
  - `VIDEO_PRESETS.landscape1080p`（`1920x1080 / 30fps`）
  - `VIDEO_PRESETS.vertical1080p`（`1080x1920 / 30fps`・ショート動画用）
  - `VIDEO_PRESETS.square1080p`（`1080x1080 / 30fps`）
  - `DEFAULT_FPS`（`30`）, `THEME`
- **ユーティリティ（`src/shared/utils/timing.ts`）**: `sec(seconds, fps)`（秒→フレーム変換）

<!-- site:internal -->

## 公開ギャラリーの更新

`site/src/data/gallery.json` の項目ごとに、対応するコンポーネントと同名の Composition の既定 Props から静止画を生成します。`gif: true` の項目は、Remotion で軽量なアニメーション GIF も自動生成します。動きを減らす設定では静止画が表示されます。音声の項目は同梱サンプルを使います。ギャラリーの説明文にはこのMarkdownの表が直接使われます。個別プレビューの `Composition` と既定値は対応する共通コンポーネントのファイルにあります。

- `pnpm docs:dev` で [ローカルの公式ドキュメント](http://127.0.0.1:4174/) を起動し、ナビゲーションの **ギャラリー** を開きます。既に生成済みのギャラリー素材があれば再利用します。
- 部品・画像・音源を変更した場合は `pnpm docs:build` で素材を含めて再生成します。公開するファイルは `build/docs/` に出力されます。

開発元の GitHub リポジトリで **Settings → Pages → Source** を **GitHub Actions** に設定すると、`main` を更新したときに **Publish documentation** が公式ドキュメントとギャラリーを一緒に公開します。`main` を選んで手動実行することもできます。

<!-- site:end -->
