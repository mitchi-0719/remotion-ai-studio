import { Composition } from "remotion";
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME } from "../theme";

export interface SceneCaptionProps {
  stepLabel: string;
  caption: string;
  brandColor: string;
  surfaceColor: string;
  textColor: string;
  borderColor?: string;
  fontFamily?: string;
  /** テロップの登場を始めるフレーム。現在のシーンまたはコンポジションが基準です。 */
  delay?: number;
}

/** ステップ名と操作の説明を、画面下部のカードにまとめて表示します。 */
export const SceneCaption: React.FC<SceneCaptionProps> = ({
  stepLabel,
  caption,
  brandColor,
  surfaceColor,
  textColor,
  borderColor = "#dbe4f0",
  fontFamily = THEME.fonts.sans,
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const opacity = interpolate(progress, [0, 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(progress, [0, 1], [28, 0]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 44,
        paddingLeft: 80,
        paddingRight: 80,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          display: "inline-flex",
          alignItems: "center",
          gap: 20,
          backgroundColor: `${surfaceColor}F5`,
          border: `1.5px solid ${borderColor}`,
          borderRadius: 18,
          padding: "16px 30px 16px 20px",
          boxShadow:
            "0 20px 44px -10px rgba(39, 55, 79, 0.16), 0 6px 16px -4px rgba(37, 107, 199, 0.08)",
          fontFamily,
          maxWidth: "92%",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "8px 18px",
            borderRadius: 9999,
            backgroundColor: brandColor,
            color: "#ffffff",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.04em",
            flexShrink: 0,
          }}
        >
          {stepLabel}
        </span>

        <span
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: textColor,
            lineHeight: 1.35,
            whiteSpace: "pre-line",
          }}
        >
          {caption}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const sceneCaptionPreviewSchema = z.object({
  stepLabel: z.string(),
  caption: zTextarea(),
  brandColor: zColor(),
  surfaceColor: zColor(),
  textColor: zColor(),
});

function SceneCaptionPreview(props: z.infer<typeof sceneCaptionPreviewSchema>) {
  return (
    <Background>
      <SceneCaption {...props} />
    </Background>
  );
}

export const SceneCaptionPreviewComposition = () => (
  <Composition
    id="SceneCaption"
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
);
