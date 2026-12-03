# 共通コンポーネントカタログ

動画の背景、テロップ、操作デモ、音声に使える16個の部品です。動画コードでは `@shared/index` から読み込めます。画像・動画で一覧するには [共通コンポーネントギャラリー](https://mitchi-0719.github.io/remotion-ai-studio/) を開いてください。

`pnpm dev` で Remotion Studio を起動し、左側の **SharedPreview** から見本を選びます。下表のリンクは既定ポート（3000）で起動した Studio を開きます。右側の Props パネルで見本の文言や設定を試せます。登場アニメーションや音声は、再生するかタイムラインを移動して確認してください。

## 背景・タイトル・進行表示

| 部品            | 見た目と使いどころ                                                                                   | できること                                                                                                                                                | Studio プレビュー                                                |
| --------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `Background`    | 画面全体を覆う放射状グラデーション。点グリッドを重ねられる。複数シーンに共通の背景を敷くときに使う。 | `from` / `to` で色を調整し、`showGrid` でグリッドを切り替える。`children` に上に重ねる要素を渡せる。                                                      | [SharedBackground](http://localhost:3000/SharedBackground)       |
| `TitleCard`     | 大きなタイトルに、小さなバッジとサブコピーが順に現れる。動画や章の冒頭向け。                         | `title`、`subtitle`、`badge` を指定。中央揃え・左揃えや文字色、バッジ色を調整できる。                                                                     | [SharedTitleCard](http://localhost:3000/SharedTitleCard)         |
| `BadgePill`     | 角が丸い小さなラベル。カテゴリや「編集中」などの状態表示向け。                                       | `label`、文字サイズ、文字・背景・枠色、先頭のドットを調整。`delay` で登場を遅らせられる。                                                                 | [SharedBadgePill](http://localhost:3000/SharedBadgePill)         |
| `FeatureGrid`   | 見出し・説明を載せたカードが時間差で現れる。機能一覧やプラン比較向け。                               | 2〜4列に並べ、`activeIndex` で1枚または全件を強調。カードごとにバッジ、補足、強調色を指定できる。`startFrame` と `staggerFrames` で登場タイミングを調整。 | [SharedFeatureGrid](http://localhost:3000/SharedFeatureGrid)     |
| `StepIndicator` | 番号と文言付きのピルを矢印でつないだ横並びの表示。操作手順の現在地を示すときに使う。                 | `steps` と0始まりの `activeStepIndex` を渡すと、完了・現在・未完了の表示が変わる。見本のようにフレームから現在の番号を計算して切り替えられる。            | [SharedStepIndicator](http://localhost:3000/SharedStepIndicator) |
| `ProgressBar`   | 端から端へ伸びる細い横棒。動画全体や区間の進行度を表示する。                                         | `progress` を省略するとコンポジションの尺に沿って進む。区間の進行度を示すには `0`〜`1` の値を渡す。上下の配置、色、太さ、余白を変更できる。               | [SharedProgressBar](http://localhost:3000/SharedProgressBar)     |
| `OutroCard`     | サービス名・締めのコピー・CTA・URL・タグがまとまった終了カード。                                     | 各テキストと配色を選べる。表示したい項目だけ指定できる。                                                                                                  | [SharedOutroCard](http://localhost:3000/SharedOutroCard)         |

## 字幕・話者名・手順テロップ

| 部品           | 見た目と使いどころ                                                                       | できること                                                                 | Studio プレビュー                                              |
| -------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Subtitle`     | 画面下の中央に出る暗い半透明の字幕帯。ナレーションの字幕や短い補足向け。                 | `text` と `bottomOffset` を指定。表示区間の前後でフェードする。            | [SharedSubtitle](http://localhost:3000/SharedSubtitle)         |
| `LowerThird`   | 画面左下に出る色付きの縦ラインと、名前・肩書きのラベル。登壇者や話者の紹介向け。         | `name`、`role`、`accentColor` を指定。下から短くせり上がって表示される。   | [SharedLowerThird](http://localhost:3000/SharedLowerThird)     |
| `SceneCaption` | 色付きのステップバッジと説明が並ぶ下部カード。操作動画で手順と操作内容を示すときに使う。 | `stepLabel`、改行可能な `caption`、配色、登場までの `delay` を調整できる。 | [SharedSceneCaption](http://localhost:3000/SharedSceneCaption) |

## 操作画面・動画素材・カメラ

| 部品            | 見た目と使いどころ                                                                                 | できること                                                                                                                                                                              | Studio プレビュー                                                |
| --------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `BrowserFrame`  | 3色のウィンドウボタンと URL バーが付いた角丸のブラウザ枠。Web アプリの操作画面を見せるときに使う。 | 中に動画やモック UI を置ける。URL 表示、枠やヘッダーの配色、3D の傾き、拡大率、不透明度を調整できる。                                                                                   | [SharedBrowserFrame](http://localhost:3000/SharedBrowserFrame)   |
| `DemoMediaSlot` | 指定した動画を表示する領域。ファイルが空欄または見つからない場合は、渡した代替画面を表示する。     | `videoFile` と任意の `basePath` で `public/` 内の素材を指定。再生速度、ミュート、収め方（`contain` / `cover` / `fill`）を調整できる。見本は代替画面から始まり、Props で実動画を試せる。 | [SharedDemoMediaSlot](http://localhost:3000/SharedDemoMediaSlot) |
| `ZoomCamera`    | 映像や UI を指定箇所に向けて拡大し、元の倍率へ戻す。小さな操作対象を見せるときに使う。             | `focusX` / `focusY` は画面左上からのパーセント。倍率と拡大・縮小の開始フレームや尺を指定できる。`showHighlight` で注目枠を表示し、位置・幅・高さ・色を調整できる。                      | [SharedZoomCamera](http://localhost:3000/SharedZoomCamera)       |

## 音声

音声部品自体に画面表示はありません。見本のタイトルを目印に、Studio で再生して音を確認できます。

| 部品           | 聞こえ方と使いどころ                                               | できること                                                                                                                                         | Studio プレビュー                                              |
| -------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `NarrationCue` | 指定位置から台詞が流れる。シーンの導入や説明を合わせるときに使う。 | `from` と音量を指定。音源は `src` で直接指定するか、`slug`・`engine`・`clip` で選べる。見本で同じ台詞の VOICEVOX と AivisSpeech を切り替えられる。 | [SharedNarrationCue](http://localhost:3000/SharedNarrationCue) |
| `SfxCue`       | 指定位置で短い音が一度鳴る。クリックや切り替えの強調向け。         | `src`、`from`、音量、再生区間の長さを指定。見本では既定で1秒の位置に効果音が入る。                                                                 | [SharedSfxCue](http://localhost:3000/SharedSfxCue)             |
| `BgmTrack`     | 背景で音楽が流れ、冒頭と末尾で音量が変わる。                       | `src`、音量、ループの有無、フェードイン・アウトのフレーム数を指定できる。                                                                          | [SharedBgmTrack](http://localhost:3000/SharedBgmTrack)         |

各音声部品の `enabled` は音声のオン・オフに使えます。`from` と `durationInFrames` はフレーム単位です。個別試聴の Props で表示される `startSec` は秒単位で、見本がフレームに変換します。

## 組み合わせの見本

- [SharedCards](http://localhost:3000/SharedCards) はカードの強調に合わせてバッジを切り替えます。
- [SharedSteps](http://localhost:3000/SharedSteps) は手順表示と進捗バーを一緒に再生します。
- [SharedCaptions](http://localhost:3000/SharedCaptions) は同じ背景で字幕、話者名、手順テロップを3秒ずつ表示します。
- [SharedDemo](http://localhost:3000/SharedDemo) はブラウザ枠にデモ素材を入れて拡大します。既定ではハイライト枠をオフにしています。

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

## 公開ギャラリーの更新

`scripts/gallery/catalog.mjs` の項目ごとに、対応する `Shared<コンポーネント名>` の既定 Props から静止画を生成します。`video: true` の項目は、再生可能な短い動画も生成します。音声の項目は同梱サンプルを使います。

```bash
pnpm gallery:build
python3 -m http.server 4173 --bind 127.0.0.1 --directory build/gallery
```

ブラウザで `http://127.0.0.1:4173` を開きます。開発元の GitHub リポジトリで **Settings → Pages → Source** を **GitHub Actions** に設定すると、`main` を更新したときに **Publish component gallery** が `build/gallery` の内容を公開します。`main` を選んで手動実行することもできます。
