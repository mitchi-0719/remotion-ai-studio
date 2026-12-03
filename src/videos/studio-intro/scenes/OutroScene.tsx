import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NarrationCue, SfxCue, THEME } from "@shared/index";
import type { StudioIntroProps } from "../schema";
import { StudioBackdrop } from "./StudioBackdrop";

export const OutroScene: React.FC<StudioIntroProps> = ({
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
        src="common/sfx/sfx-chime.mp3"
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
