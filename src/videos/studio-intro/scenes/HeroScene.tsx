import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NarrationCue, SfxCue } from "@shared/index";
import type { StudioIntroProps } from "../schema";
import { StudioBackdrop } from "./StudioBackdrop";

export const HeroScene: React.FC<StudioIntroProps> = ({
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
        src="common/sfx/sfx-pop.mp3"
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
