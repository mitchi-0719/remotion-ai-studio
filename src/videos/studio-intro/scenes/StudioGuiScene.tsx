import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BrowserFrame,
  NarrationCue,
  SceneCaption,
  SfxCue,
} from "@shared/index";
import type { StudioIntroProps } from "../schema";
import { StudioBackdrop } from "./StudioBackdrop";

export const StudioGuiScene: React.FC<StudioIntroProps> = ({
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
        src="common/sfx/sfx-whoosh.mp3"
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
                  GUI 編集後、保存ボタンで動画の index.tsx へ書き戻し可能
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
