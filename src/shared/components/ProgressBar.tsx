import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import type React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface ProgressBarProps {
  /** 0〜1 の進捗率。省略時は動画全体の現在フレームから自動算出 */
  progress?: number;
  position?: "top" | "bottom";
  height?: number;
  color?: string;
  trackColor?: string;
  /** 左右と指定した端からの余白。単位はピクセルで、0 のときは画面端まで伸びます。 */
  margin?: number;
  /** 角丸の半径（ピクセル）。margin が正のときだけ適用されます。 */
  borderRadius?: number;
}

/** 動画やシーンの進捗を、画面の上端または下端の横棒で示します。 */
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

const progressPreviewSchema = z.object({
  position: z.enum(["top", "bottom"]),
  color: zColor(),
  trackColor: zColor(),
  height: z.number().positive(),
  margin: z.number().nonnegative(),
});

function ProgressPreview(props: z.infer<typeof progressPreviewSchema>) {
  return (
    <Background>
      <ProgressBar {...props} />
    </Background>
  );
}

export const ProgressBarPreviewComposition = () => (
  <Composition
    id="ProgressBar"
    component={ProgressPreview}
    schema={progressPreviewSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      position: "bottom",
      color: "#60a5fa",
      trackColor: "#334155",
      height: 12,
      margin: 80,
    }}
  />
);
