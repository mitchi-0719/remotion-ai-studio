import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NarrationCue, SceneCaption, SfxCue, THEME } from "@shared/index";
import type { StudioIntroProps } from "../schema";
import { StudioBackdrop } from "./StudioBackdrop";

export const MultiTtsScene: React.FC<StudioIntroProps> = ({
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
        src="common/sfx/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.55}
        durationInFrames={12}
      />
      <SfxCue
        from={AIVIS_START}
        src="common/sfx/sfx-pop.mp3"
        enabled={enableAudio}
        volume={sfxVolume * 0.55}
        durationInFrames={12}
      />
      <SfxCue
        from={ELEVENLABS_START}
        src="common/sfx/sfx-pop.mp3"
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
