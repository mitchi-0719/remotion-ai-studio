import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";

export interface BadgePillProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  showDot?: boolean;
  delay?: number;
  fontSize?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
}

/**
 * ステータス・ステップ・カテゴリ表示用の汎用ピルバッジ
 */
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
