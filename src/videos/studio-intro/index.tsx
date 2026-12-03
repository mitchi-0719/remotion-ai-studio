import type React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  type CalculateMetadataFunction,
  Composition,
  Folder,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BgmTrack, DEFAULT_FPS, VIDEO_PRESETS, sec } from "@shared/index";
import { StudioIntroSchema, type StudioIntroProps } from "./schema";
import { HeroScene } from "./scenes/HeroScene";
import { StudioGuiScene } from "./scenes/StudioGuiScene";
import { MultiTtsScene } from "./scenes/MultiTtsScene";
import { OutroScene } from "./scenes/OutroScene";

const TRANSITION_FRAMES = 10;

export const calculateStudioIntroMetadata: CalculateMetadataFunction<
  StudioIntroProps
> = ({ props }) => {
  const totalSec =
    props.heroSec + props.studioSec + props.ttsSec + props.outroSec;
  return {
    durationInFrames: sec(totalSec, DEFAULT_FPS),
    fps: DEFAULT_FPS,
  };
};

export const StudioIntro: React.FC<StudioIntroProps> = (props) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const heroFrames = sec(props.heroSec, DEFAULT_FPS) + TRANSITION_FRAMES;
  const studioFrames = sec(props.studioSec, DEFAULT_FPS) + TRANSITION_FRAMES;
  const ttsFrames = sec(props.ttsSec, DEFAULT_FPS) + TRANSITION_FRAMES;
  const outroFrames = sec(props.outroSec, DEFAULT_FPS);

  const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });

  const endFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 18), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: props.backgroundColor }}>
      <BgmTrack
        src="common/bgm/bgm-studio-pulse.mp3"
        enabled={props.enableAudio}
        volume={props.bgmVolume}
      />
      <AbsoluteFill style={{ opacity: endFade }}>
        <TransitionSeries>
          <TransitionSeries.Sequence
            durationInFrames={heroFrames}
            name="1. Hero"
          >
            <HeroScene {...props} />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={timing} />

          <TransitionSeries.Sequence
            durationInFrames={studioFrames}
            name="2. Studio GUI"
          >
            <StudioGuiScene {...props} />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={slide({ direction: "from-right" })}
            timing={timing}
          />

          <TransitionSeries.Sequence
            durationInFrames={ttsFrames}
            name="3. Multi-TTS"
          >
            <MultiTtsScene {...props} />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={timing} />

          <TransitionSeries.Sequence
            durationInFrames={outroFrames}
            name="4. Outro"
          >
            <OutroScene {...props} />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const StudioIntroCompositions = () => (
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
);
