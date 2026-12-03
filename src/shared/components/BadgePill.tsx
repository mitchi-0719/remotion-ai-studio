import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Centered } from "./previewSupport";
import { Background } from "./Background";
import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";

export interface BadgePillProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  showDot?: boolean;
  /** 登場を遅らせるフレーム数。0 以下では最初から表示します。 */
  delay?: number;
  fontSize?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
}

/** カテゴリや状態を示す、角丸のラベルを表示します。 */
export const BadgePill: React.FC<BadgePillProps> = ({
  label,
  color = "#2563eb",
  backgroundColor,
  borderColor,
  showDot = true,
  delay = 0,
  fontSize = 22,
  fontFamily = THEME.fonts.sans,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress =
    delay > 0
      ? spring({
          frame: frame - delay,
          fps,
          config: { damping: 16, stiffness: 160 },
        })
      : 1;

  const opacity = interpolate(progress, [0, 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(progress, [0, 1], [14, 0]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 24px",
        borderRadius: 9999,
        backgroundColor: backgroundColor ?? `${color}16`,
        border: `1.5px solid ${borderColor ?? `${color}38`}`,
        color,
        fontSize,
        fontWeight: 800,
        letterSpacing: "0.06em",
        fontFamily,
        opacity,
        transform: `translateY(${translateY}px)`,
        ...style,
      }}
    >
      {showDot && <span style={{ fontSize: fontSize * 0.75 }}>●</span>}
      <span>{label}</span>
    </div>
  );
};

const badgePreviewSchema = z.object({
  label: z.string(),
  color: zColor(),
  showDot: z.boolean(),
  fontSize: z.number().positive(),
});

function BadgePreview(props: z.infer<typeof badgePreviewSchema>) {
  return (
    <Background>
      <Centered>
        <BadgePill {...props} />
      </Centered>
    </Background>
  );
}

export const BadgePillPreviewComposition = () => (
  <Composition
    id="BadgePill"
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
);
