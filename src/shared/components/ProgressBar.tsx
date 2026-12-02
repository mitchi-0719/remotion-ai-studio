import type React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface ProgressBarProps {
  /** 0〜1 の進捗率。省略時は動画全体の現在フレームから自動算出 */
  progress?: number;
  position?: "top" | "bottom";
  height?: number;
  color?: string;
  trackColor?: string;
  margin?: number;
  borderRadius?: number;
}

/**
 * 動画全体またはシーン内の進捗を表示するプログレスバー（width % 直接補間で角丸崩れを防止）
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  position = "top",
  height = 8,
  color = "#2563eb",
  trackColor = "rgba(15, 23, 42, 0.12)",
  margin = 0,
  borderRadius = 9999,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const ratio =
    progress !== undefined
      ? Math.max(0, Math.min(1, progress))
      : interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const widthPct = Number((ratio * 100).toFixed(2));

  return (
    <div
      style={{
        position: "absolute",
        left: margin,
        right: margin,
        ...(position === "top" ? { top: margin } : { bottom: margin }),
        height,
        backgroundColor: trackColor,
        borderRadius: margin > 0 ? borderRadius : 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: `${widthPct}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: margin > 0 ? borderRadius : 0,
        }}
      />
    </div>
  );
};
