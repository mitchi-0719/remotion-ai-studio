# 共通コンポーネント・スキーマ リファレンス（`@shared/index`）

`src/shared/` には複数の動画でそのまま使い回せる UI・音声・デモ・カメラ部品と共通 Zod スキーマが揃っています。  
新規動画を作るときは、自前実装の前に `@shared/index` のパーツを再利用してください。

---

## 1. 音声コンポーネント

| コンポーネント     | 用途                                                        | 主な Props                                                             |
| ------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------- |
| **`NarrationCue`** | 指定フレームからナレーションを再生                          | `from`, `enabled`, `volume`, (`src` または `slug` + `engine` + `clip`) |
| **`SfxCue`**       | 指定フレームで効果音（SE）を 1 ショット再生                 | `from`, `src`, `enabled`, `volume`, `durationInFrames`                 |
| **`BgmTrack`**     | 先頭フェードイン・末尾フェードアウト付きで BGM をループ再生 | `src`, `enabled`, `volume`, `loop`, `fadeInFrames`, `fadeOutFrames`    |

```tsx
import { BgmTrack, NarrationCue, SfxCue } from "@shared/index";

<BgmTrack src="common/audio/bgm-studio-pulse.mp3" enabled={enableAudio} volume={bgmVolume} />

<NarrationCue
  from={12}
  slug="my-video"
  engine={narrationEngine}
  clip="01-hook.mp3"
  enabled={enableAudio}
  volume={narrationVolume}
/>

<SfxCue from={24} src="common/audio/sfx-pop.mp3" enabled={enableAudio} volume={sfxVolume} />
```

---

## 2. デモ・カメラ・フレームコンポーネント

| コンポーネント      | 用途                                                                                          | 主な Props                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **`BrowserFrame`**  | URL バー付きのブラウザウィンドウ枠                                                            | `url`, `borderColor`, `surfaceColor`, `style`, `children`                                 |
| **`ZoomCamera`**    | 指定座標（`focusX`, `focusY` %）へ滑らかにズームイン・アウト＋注目ハイライト枠                | `zoomScale`, `focusX`, `focusY`, `zoomInStartFrame`, `zoomOutStartFrame`, `showHighlight` |
| **`DemoMediaSlot`** | `public/<basePath>/<videoFile>` があれば実動画を再生、未配置ならモック UI（`fallback`）を表示 | `basePath`, `videoFile`, `playbackRate`, `muted`, `fallback`                              |

---

## 3. UI・テロップ・背景コンポーネント

| コンポーネント      | 用途                                                          | 主な Props                                                                                              |
| ------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **`Background`**    | 共通グラデーション・グリッド背景                              | `children`, `style` 等                                                                                  |
| **`TitleCard`**     | バッジ・メインタイトル・サブコピーのタイトルカード            | `badge`, `title`, `subtitle`                                                                            |
| **`BadgePill`**     | ステータス・カテゴリ・ステップ表示用の汎用ピルバッジ          | `label`, `color`, `showDot`, `delay`, `fontSize`                                                        |
| **`FeatureGrid`**   | 2〜4 カラムの機能紹介・比較カードグリッド（時間差・強調対応） | `items`, `columns`, `activeIndex`, `brandColor`, `staggerFrames`                                        |
| **`StepIndicator`** | `01 → 02 → 03` のステップ進行インジケーター                   | `steps`, `activeStepIndex`, `brandColor`                                                                |
| **`ProgressBar`**   | 動画全体・シーン内の進捗バー（`width %` 直接補間）            | `progress`, `position`, `height`, `color`, `trackColor`                                                 |
| **`OutroCard`**     | サービス名・締めコピー・CTA・URL・タグの汎用エンディング      | `title`, `closingCopy`, `ctaText`, `url`, `tags`, `brandColor`                                          |
| **`SceneCaption`**  | ステップバッジ付き下部テロップカード（SaaS / 操作解説向け）   | `stepLabel`, `caption`, `brandColor`, `surfaceColor`, `textColor`, `borderColor`, `fontFamily`, `delay` |
| **`Subtitle`**      | シンプルな下部字幕テロップ                                    | `text` 等                                                                                               |
| **`LowerThird`**    | 話者名・肩書きなどの左下ローワーサード                        | `title`, `subtitle` 等                                                                                  |

---

## 4. 共通 Zod スキーマ（`src/shared/schemas/`）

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

## 5. フック・テーマ・ユーティリティ

- **フック（`src/shared/hooks/useMotion.ts`）**: `useFadeInOut`, `useSpringPop` 等
- **テーマ・プリセット（`src/shared/theme/`）**:
  - `VIDEO_PRESETS.landscape1080p`（`1920x1080 / 30fps`）
  - `VIDEO_PRESETS.vertical1080p`（`1080x1920 / 30fps`・ショート動画用）
  - `VIDEO_PRESETS.square1080p`（`1080x1080 / 30fps`）
  - `DEFAULT_FPS`（`30`）, `THEME`
- **ユーティリティ（`src/shared/utils/timing.ts`）**: `sec(seconds, fps)`（秒→フレーム変換）
