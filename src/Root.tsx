import React from "react";
import { Composition, Folder } from "remotion";
import { Background, VIDEO_PRESETS, sec } from "@shared/index";
import {
  StudioIntro,
  calculateStudioIntroMetadata,
} from "@videos/studio-intro";
import { StudioIntroSchema } from "@videos/studio-intro/schema";

import {
  BgmPreview,
  bgmPreviewSchema,
  NarrationPreview,
  narrationPreviewSchema,
  SfxPreview,
  sfxPreviewSchema,
} from "./previews/audio";
import {
  backgroundPreviewSchema,
  BadgePreview,
  badgePreviewSchema,
  BrowserPreview,
  browserPreviewSchema,
  FeatureGridPreview,
  LowerThirdPreview,
  lowerThirdPreviewSchema,
  MediaPreview,
  mediaPreviewSchema,
  ProgressPreview,
  progressPreviewSchema,
  SceneCaptionPreview,
  sceneCaptionPreviewSchema,
  StepIndicatorPreview,
  SubtitlePreview,
  subtitlePreviewSchema,
  ZoomPreview,
  zoomPreviewSchema,
  CaptionsPreview,
  captionsPreviewSchema,
  CardsPreview,
  cardsPreviewSchema,
  DemoPreview,
  demoPreviewSchema,
  OutroPreview,
  outroPreviewSchema,
  StepsPreview,
  stepsPreviewSchema,
  TitlePreview,
  titlePreviewSchema,
} from "./previews/shared";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Demo">
        <Composition
          id="StudioIntro"
          component={StudioIntro}
          schema={StudioIntroSchema}
          calculateMetadata={calculateStudioIntroMetadata}
          {...VIDEO_PRESETS.landscape1080p}
          durationInFrames={sec(29.5)}
          defaultProps={{
            heroSec: 8.5,
            studioSec: 7.5,
            ttsSec: 10,
            outroSec: 3.5,
            enableAudio: true,
            bgmVolume: 0.12,
            sfxVolume: 0.38,
            narrationVolume: 0.95,
            narrationEngine: "voicevox",
            backgroundColor: "#f8fafc",
            surfaceColor: "#ffffff",
            textColor: "#0f172a",
            mutedTextColor: "#475569",
            brandColor: "#2563eb",
            accentColor: "#06b6d4",
            heroBadge: "AI-FIRST VIDEO WORKSPACE",
            heroTitle: "AI と作る、\nプロダクト紹介動画。",
            heroSubtitle:
              "AI がコードで土台を作り、プレビュー画面で直感的に仕上げるテンプレート",
            studioStepLabel: "STEP 01",
            studioCaption: "AI が土台を実装、人間は Studio で GUI 微調整。",
            ttsStepLabel: "STEP 02",
            ttsCaption:
              "VOICEVOX・AivisSpeech・ElevenLabs をサービス別出力で比較。",
            outroTitle: "Remotion Studio",
            outroCommand: "pnpm new:video my-product",
          }}
        />
      </Folder>

      <Folder name="SharedPreview">
        <Composition
          id="SharedTitleCard"
          component={TitlePreview}
          schema={titlePreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            badge: "COMPONENT PREVIEW",
            title: "TitleCard プレビュー",
            subtitle: "共通コンポーネント単体の見た目を確認できます",
          }}
        />
        <Composition
          id="SharedCards"
          component={CardsPreview}
          schema={cardsPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            items: [
              {
                badge: "素材",
                title: "素材を配置",
                description: "画像や操作デモを取り込む",
              },
              {
                badge: "編集",
                title: "テロップを調整",
                description: "文言や配色をプレビューで確認",
              },
              {
                badge: "出力",
                title: "動画を書き出す",
                description: "仕上がりを MP4 で確認",
              },
            ],
            accentColor: "#2563eb",
          }}
        />
        <Composition
          id="SharedSteps"
          component={StepsPreview}
          schema={stepsPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            steps: ["素材を配置", "テロップを調整", "書き出し"],
            accentColor: "#2563eb",
          }}
        />
        <Composition
          id="SharedCaptions"
          component={CaptionsPreview}
          schema={captionsPreviewSchema}
          durationInFrames={sec(9)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            subtitle: "プレビューを再生して、字幕の出入りを確認します。",
            name: "山田 花子",
            role: "動画編集担当",
            stepLabel: "STEP 01",
            caption: "Props パネルからテロップを編集できます。",
            accentColor: "#2563eb",
            surfaceColor: "#ffffff",
            textColor: "#0f172a",
          }}
        />
        <Composition
          id="SharedDemo"
          component={DemoPreview}
          schema={demoPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            url: "https://app.example.com",
            videoFile: "",
            zoomScale: 1.5,
            focusX: 50,
            focusY: 50,
            showHighlight: false,
          }}
        />
        <Composition
          id="SharedOutroCard"
          component={OutroPreview}
          schema={outroPreviewSchema}
          durationInFrames={sec(4)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            title: "Remotion AI Studio",
            closingCopy: "次の動画を作ってみましょう。",
            ctaText: "pnpm new:video my-product",
            url: "example.com",
            tags: ["動画制作", "Remotion"],
            brandColor: "#2563eb",
          }}
        />
        <Composition
          id="SharedBackground"
          component={Background}
          schema={backgroundPreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{ from: "#0b1020", to: "#141c33", showGrid: true }}
        />
        <Composition
          id="SharedBadgePill"
          component={BadgePreview}
          schema={badgePreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            label: "編集中",
            color: "#60a5fa",
            showDot: true,
            fontSize: 32,
          }}
        />
        <Composition
          id="SharedFeatureGrid"
          component={FeatureGridPreview}
          schema={cardsPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            items: [
              {
                badge: "素材",
                title: "素材を配置",
                description: "画像や操作デモを取り込む",
              },
              {
                badge: "編集",
                title: "テロップを調整",
                description: "文言や配色を確認する",
              },
              {
                badge: "出力",
                title: "書き出し",
                description: "MP4 で仕上がりを確認する",
              },
            ],
            accentColor: "#2563eb",
          }}
        />
        <Composition
          id="SharedStepIndicator"
          component={StepIndicatorPreview}
          schema={stepsPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            steps: ["素材を配置", "編集", "書き出し"],
            accentColor: "#2563eb",
          }}
        />
        <Composition
          id="SharedProgressBar"
          component={ProgressPreview}
          schema={progressPreviewSchema}
          durationInFrames={sec(4)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            position: "bottom",
            color: "#60a5fa",
            trackColor: "#334155",
            height: 12,
            margin: 80,
          }}
        />
        <Composition
          id="SharedSubtitle"
          component={SubtitlePreview}
          schema={subtitlePreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            text: "字幕の出入りを確認します。",
            bottomOffset: 72,
          }}
        />
        <Composition
          id="SharedLowerThird"
          component={LowerThirdPreview}
          schema={lowerThirdPreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            name: "山田 花子",
            role: "動画編集担当",
            accentColor: "#4f7cff",
          }}
        />
        <Composition
          id="SharedSceneCaption"
          component={SceneCaptionPreview}
          schema={sceneCaptionPreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            stepLabel: "STEP 01",
            caption: "素材をタイムラインに配置します。",
            brandColor: "#2563eb",
            surfaceColor: "#ffffff",
            textColor: "#0f172a",
          }}
        />
        <Composition
          id="SharedBrowserFrame"
          component={BrowserPreview}
          schema={browserPreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{ url: "https://app.example.com", tiltX: 0, tiltY: 0 }}
        />
        <Composition
          id="SharedDemoMediaSlot"
          component={MediaPreview}
          schema={mediaPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            videoFile: "",
            playbackRate: 1,
            muted: true,
            objectFit: "contain",
          }}
        />
        <Composition
          id="SharedZoomCamera"
          component={ZoomPreview}
          schema={zoomPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            zoomScale: 1.6,
            focusX: 50,
            focusY: 50,
            showHighlight: true,
          }}
        />
        <Composition
          id="SharedNarrationCue"
          component={NarrationPreview}
          schema={narrationPreviewSchema}
          durationInFrames={sec(10)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            engine: "voicevox",
            enabled: true,
            volume: 0.8,
            startSec: 0.5,
          }}
        />
        <Composition
          id="SharedSfxCue"
          component={SfxPreview}
          schema={sfxPreviewSchema}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            src: "common/audio/sfx-pop.mp3",
            enabled: true,
            volume: 0.5,
            startSec: 1,
          }}
        />
        <Composition
          id="SharedBgmTrack"
          component={BgmPreview}
          schema={bgmPreviewSchema}
          durationInFrames={sec(6)}
          {...VIDEO_PRESETS.landscape1080p}
          defaultProps={{
            src: "common/audio/bgm-studio-pulse.mp3",
            enabled: true,
            volume: 0.4,
            loop: true,
            fadeInFrames: 30,
            fadeOutFrames: 45,
          }}
        />
      </Folder>
    </>
  );
};
