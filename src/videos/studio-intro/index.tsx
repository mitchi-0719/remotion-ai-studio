import type React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  type CalculateMetadataFunction,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BgmTrack,
  BrowserFrame,
  DEFAULT_FPS,
  NarrationCue,
  SceneCaption,
  SfxCue,
  THEME,
  sec,
} from "@shared/index";
import type { StudioIntroProps } from "./schema";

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

const StudioBackdrop: React.FC<{
  backgroundColor: string;
  brandColor: string;
  accentColor: string;
  children: React.ReactNode;
}> = ({ backgroundColor, brandColor, accentColor, children }) => (
  <AbsoluteFill
    style={{
      backgroundColor,
      backgroundImage: `radial-gradient(${brandColor}24 1.5px, transparent 1.5px)`,
      backgroundSize: "34px 34px",
      fontFamily: THEME.fonts.sans,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -220,
        right: -180,
        width: 680,
        height: 680,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${brandColor}20 0%, transparent 70%)`,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: -240,
        left: -180,
        width: 640,
        height: 640,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${accentColor}1E 0%, transparent 70%)`,
        pointerEvents: "none",
      }}
    />
    {children}
  </AbsoluteFill>
);

const HeroScene: React.FC<StudioIntroProps> = ({
  enableAudio,
  sfxVolume,
  narrationVolume,
  narrationEngine,
  backgroundColor,
  surfaceColor,
  textColor,
  mutedTextColor,
  brandColor,
  accentColor,
  heroBadge,
  heroTitle,
  heroSubtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const titleY = interpolate(titleEnter, [0, 1], [18, 0]);
  const titleScale = interpolate(titleEnter, [0, 1], [0.97, 1]);

  const agents = ["Antigravity", "Codex", "Claude Code"];

  return (
    <StudioBackdrop
      backgroundColor={backgroundColor}
      brandColor={brandColor}
      accentColor={accentColor}
    >
      <NarrationCue
        from={10}
        slug="studio-intro"
        engine={narrationEngine}
        clip="01-hero.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <SfxCue
        from={14}
        src="common/audio/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.65}
        durationInFrames={12}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: 96,
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 24px",
            borderRadius: 9999,
            backgroundColor: `${brandColor}14`,
            border: `1.5px solid ${brandColor}35`,
            color: brandColor,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.08em",
            marginBottom: 32,
          }}
        >
          <span>●</span>
          <span>{heroBadge}</span>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            color: textColor,
            whiteSpace: "pre-line",
            transform: `translateY(${titleY}px) scale(${titleScale})`,
          }}
        >
          {heroTitle}
        </h1>

        <p
          style={{
            marginTop: 28,
            marginBottom: 48,
            fontSize: 32,
            fontWeight: 600,
            lineHeight: 1.5,
            color: mutedTextColor,
            maxWidth: 1120,
            whiteSpace: "pre-line",
          }}
        >
          {heroSubtitle}
        </p>

        <div style={{ display: "flex", gap: 18 }}>
          {agents.map((name, i) => {
            const p = spring({
              frame: frame - (14 + i * 7),
              fps,
              config: { damping: 14, stiffness: 170 },
            });
            return (
              <div
                key={name}
                style={{
                  opacity: interpolate(p, [0, 0.5], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
                  padding: "14px 28px",
                  borderRadius: 16,
                  backgroundColor: surfaceColor,
                  border: "1.5px solid #e2e8f0",
                  boxShadow: "0 14px 30px -12px rgba(15, 23, 42, 0.12)",
                  fontSize: 24,
                  fontWeight: 800,
                  color: textColor,
                }}
              >
                {name}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </StudioBackdrop>
  );
};

const StudioGuiScene: React.FC<StudioIntroProps> = ({
  enableAudio,
  sfxVolume,
  narrationVolume,
  narrationEngine,
  backgroundColor,
  surfaceColor,
  textColor,
  mutedTextColor,
  brandColor,
  accentColor,
  studioStepLabel,
  studioCaption,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const playheadPct = interpolate(frame, [10, 200], [14, 86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sliderPct = interpolate(frame, [24, 150], [32, 78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <StudioBackdrop
      backgroundColor={backgroundColor}
      brandColor={brandColor}
      accentColor={accentColor}
    >
      <NarrationCue
        from={10}
        slug="studio-intro"
        engine={narrationEngine}
        clip="02-studio.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <SfxCue
        from={4}
        src="common/audio/sfx-whoosh.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.6}
        durationInFrames={16}
      />
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: 46,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(cardEnter, [0, 1], [0.96, 1])})`,
          }}
        >
          <BrowserFrame
            url="http://localhost:3000 — Remotion Studio"
            borderColor="#cbd5e1"
            surfaceColor={surfaceColor}
            style={{ width: 1440, height: 820 }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                backgroundColor: "#0f172a",
                color: "#f8fafc",
              }}
            >
              {/* 左: プレビュー & タイムライン */}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: 36,
                  gap: 24,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 18,
                    background: `linear-gradient(135deg, ${brandColor} 0%, #1e40af 100%)`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: 40,
                    boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      opacity: 0.85,
                      marginBottom: 14,
                    }}
                  >
                    LIVE PREVIEW • 1920×1080 / 30fps
                  </div>
                  <div
                    style={{
                      fontSize: 54,
                      fontWeight: 900,
                      textAlign: "center",
                    }}
                  >
                    StudioIntro
                  </div>
                </div>

                {/* タイムラインバー */}
                <div
                  style={{
                    height: 112,
                    borderRadius: 14,
                    backgroundColor: "#1e293b",
                    padding: "18px 22px",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", gap: 10 }}>
                    {["1. Hero", "2. Studio", "3. TTS", "4. Outro"].map(
                      (label, idx) => (
                        <div
                          key={label}
                          style={{
                            flex: 1,
                            height: 32,
                            borderRadius: 8,
                            backgroundColor: idx === 1 ? brandColor : "#334155",
                            display: "flex",
                            alignItems: "center",
                            paddingLeft: 12,
                            fontSize: 16,
                            fontWeight: 700,
                          }}
                        >
                          {label}
                        </div>
                      ),
                    )}
                  </div>
                  <div
                    style={{
                      height: 24,
                      borderRadius: 6,
                      backgroundColor: `${accentColor}40`,
                      border: `1px solid ${accentColor}`,
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 12,
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#e0f2fe",
                    }}
                  >
                    NarrationTrack (voicevox / aivis / elevenlabs)
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      bottom: 8,
                      left: `${playheadPct}%`,
                      width: 3,
                      backgroundColor: "#f43f5e",
                      borderRadius: 2,
                    }}
                  />
                </div>
              </div>

              {/* 右: Zod Props パネル */}
              <div
                style={{
                  width: 420,
                  backgroundColor: "#111827",
                  borderLeft: "1px solid #1f2937",
                  padding: 30,
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#e2e8f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Props (Zod Schema)</span>
                  <span
                    style={{
                      fontSize: 15,
                      padding: "4px 12px",
                      borderRadius: 8,
                      backgroundColor: brandColor,
                    }}
                  >
                    Save
                  </span>
                </div>

                {[
                  {
                    label: "heroTitle",
                    value: "AI と作る、プロダクト紹介動画。",
                  },
                  { label: "narrationEngine", value: "elevenlabs ▾" },
                  { label: "brandColor", value: brandColor },
                ].map((field) => (
                  <div
                    key={field.label}
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    <span
                      style={{
                        fontSize: 15,
                        color: "#94a3b8",
                        fontWeight: 700,
                      }}
                    >
                      {field.label}
                    </span>
                    <div
                      style={{
                        padding: "12px 14px",
                        borderRadius: 10,
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#f8fafc",
                      }}
                    >
                      {field.value}
                    </div>
                  </div>
                ))}

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 15,
                      color: "#94a3b8",
                      fontWeight: 700,
                    }}
                  >
                    <span>zoomScale</span>
                    <span style={{ color: "#38bdf8" }}>
                      {(1 + (sliderPct / 100) * 0.6).toFixed(2)}x
                    </span>
                  </div>
                  <div
                    style={{
                      height: 10,
                      borderRadius: 9999,
                      backgroundColor: "#1e293b",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${sliderPct}%`,
                        height: "100%",
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    fontSize: 15,
                    color: mutedTextColor,
                  }}
                >
                  GUI 編集後、保存ボタンで Root.tsx へ書き戻し可能
                </div>
              </div>
            </div>
          </BrowserFrame>
        </div>
      </AbsoluteFill>

      <SceneCaption
        stepLabel={studioStepLabel}
        caption={studioCaption}
        brandColor={brandColor}
        surfaceColor={surfaceColor}
        textColor={textColor}
        delay={4}
      />
    </StudioBackdrop>
  );
};

const MultiTtsScene: React.FC<StudioIntroProps> = ({
  enableAudio,
  sfxVolume,
  narrationVolume,
  narrationEngine,
  backgroundColor,
  surfaceColor,
  textColor,
  mutedTextColor,
  brandColor,
  accentColor,
  ttsStepLabel,
  ttsCaption,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const engines = [
    {
      id: "voicevox",
      name: "VOICEVOX / Nemo",
      desc: "テンポ重視・ローカル無料\n細かな仮名・アクセント補正",
      out: "StudioIntro_voicevox.mp4",
      color: "#10b981",
    },
    {
      id: "aivis",
      name: "AivisSpeech",
      desc: "自然な抑揚・感情表現\nローカル完結で高品質",
      out: "StudioIntro_aivis.mp4",
      color: "#3b82f6",
    },
    {
      id: "elevenlabs",
      name: "ElevenLabs",
      desc: "多言語・スタジオ品質 TTS\n効果音（SFX）・BGM も生成",
      out: "StudioIntro_elevenlabs.mp4",
      color: "#0f172a",
    },
  ];

  const VOICEVOX_START = 10;
  const AIVIS_START = 72;
  const ELEVENLABS_START = 130;
  const SUMMARY_START = 180;

  const isSummaryPhase = frame >= SUMMARY_START;
  const activeIdx = frame < AIVIS_START ? 0 : frame < ELEVENLABS_START ? 1 : 2;

  return (
    <StudioBackdrop
      backgroundColor={backgroundColor}
      brandColor={brandColor}
      accentColor={accentColor}
    >
      <NarrationCue
        from={VOICEVOX_START}
        slug="studio-intro"
        engine={narrationEngine}
        clip="03a-tts-voicevox.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <NarrationCue
        from={AIVIS_START}
        slug="studio-intro"
        engine={narrationEngine}
        clip="03b-tts-aivis.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <NarrationCue
        from={ELEVENLABS_START}
        slug="studio-intro"
        engine={narrationEngine}
        clip="03c-tts-elevenlabs.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <NarrationCue
        from={SUMMARY_START}
        slug="studio-intro"
        engine={narrationEngine}
        clip="03d-tts-summary.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <SfxCue
        from={VOICEVOX_START}
        src="common/audio/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.55}
        durationInFrames={12}
      />
      <SfxCue
        from={AIVIS_START}
        src="common/audio/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.55}
        durationInFrames={12}
      />
      <SfxCue
        from={ELEVENLABS_START}
        src="common/audio/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.55}
        durationInFrames={12}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 120,
          paddingLeft: 96,
          paddingRight: 96,
          gap: 36,
        }}
      >
        <div
          style={{
            padding: "12px 26px",
            borderRadius: 14,
            backgroundColor: surfaceColor,
            border: "1.5px solid #cbd5e1",
            fontFamily: THEME.fonts.mono,
            fontSize: 24,
            fontWeight: 700,
            color: textColor,
            boxShadow: "0 10px 24px -10px rgba(15, 23, 42, 0.1)",
          }}
        >
          narration.json → public/&lt;slug&gt;/narration/
          <span style={{ color: brandColor }}>
            {isSummaryPhase ? "<service>" : engines[activeIdx].id}
          </span>
          /
        </div>

        <div
          style={{ display: "flex", gap: 28, width: "100%", maxWidth: 1520 }}
        >
          {engines.map((engine, i) => {
            const p = spring({
              frame: frame - i * 8,
              fps,
              config: { damping: 16, stiffness: 150 },
            });
            const isActive = isSummaryPhase || i === activeIdx;
            return (
              <div
                key={engine.id}
                style={{
                  flex: 1,
                  transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px) scale(${isActive ? 1.03 : 0.98})`,
                  opacity: interpolate(p, [0, 0.5], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  backgroundColor: surfaceColor,
                  borderRadius: 24,
                  padding: 36,
                  border: isActive
                    ? `3px solid ${brandColor}`
                    : "1.5px solid #dbe4f0",
                  boxShadow: isActive
                    ? `0 24px 48px -12px ${brandColor}33`
                    : "0 12px 28px -12px rgba(15, 23, 42, 0.08)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignSelf: "flex-start",
                    padding: "6px 14px",
                    borderRadius: 9999,
                    backgroundColor: `${engine.color}18`,
                    color: engine.color,
                    fontSize: 18,
                    fontWeight: 800,
                    fontFamily: THEME.fonts.mono,
                  }}
                >
                  --tts {engine.id}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: textColor,
                  }}
                >
                  {engine.name}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    lineHeight: 1.55,
                    color: mutedTextColor,
                    whiteSpace: "pre-line",
                    flex: 1,
                  }}
                >
                  {engine.desc}
                </div>
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: 12,
                    backgroundColor: isActive ? `${brandColor}12` : "#f1f5f9",
                    fontFamily: THEME.fonts.mono,
                    fontSize: 18,
                    fontWeight: 700,
                    color: isActive ? brandColor : textColor,
                  }}
                >
                  out/{engine.out}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      <SceneCaption
        stepLabel={ttsStepLabel}
        caption={ttsCaption}
        brandColor={brandColor}
        surfaceColor={surfaceColor}
        textColor={textColor}
        delay={4}
      />
    </StudioBackdrop>
  );
};

const OutroScene: React.FC<StudioIntroProps> = ({
  enableAudio,
  sfxVolume,
  narrationVolume,
  narrationEngine,
  backgroundColor,
  surfaceColor,
  textColor,
  brandColor,
  accentColor,
  outroTitle,
  outroCommand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <StudioBackdrop
      backgroundColor={backgroundColor}
      brandColor={brandColor}
      accentColor={accentColor}
    >
      <NarrationCue
        from={10}
        slug="studio-intro"
        engine={narrationEngine}
        clip="04-outro.mp3"
        enabled={enableAudio}
        volume={narrationVolume}
      />
      <SfxCue
        from={6}
        src="common/audio/sfx-chime.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.7}
        durationInFrames={30}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          gap: 32,
          padding: 96,
        }}
      >
        <div
          style={{
            fontSize: 88,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            color: textColor,
            transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
          }}
        >
          {outroTitle}
        </div>

        <div
          style={{
            padding: "20px 38px",
            borderRadius: 18,
            backgroundColor: "#0f172a",
            color: "#f8fafc",
            fontFamily: THEME.fonts.mono,
            fontSize: 32,
            fontWeight: 700,
            boxShadow: "0 20px 44px -12px rgba(15, 23, 42, 0.3)",
          }}
        >
          <span style={{ color: accentColor }}>$ </span>
          {outroCommand}
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["MIT License", "GitHub Template", "Remotion v4"].map((tag) => (
            <span
              key={tag}
              style={{
                padding: "10px 22px",
                borderRadius: 9999,
                backgroundColor: surfaceColor,
                border: "1.5px solid #cbd5e1",
                fontSize: 20,
                fontWeight: 700,
                color: textColor,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </AbsoluteFill>
    </StudioBackdrop>
  );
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
        src="common/audio/bgm-studio-pulse.mp3"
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
