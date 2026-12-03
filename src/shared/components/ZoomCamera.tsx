import { Composition } from "remotion";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Centered } from "./previewSupport";
import { Background } from "./Background";
import { BadgePill } from "./BadgePill";
import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";

interface ZoomCameraProps {
  zoomScale: number;
  /** 拡大の基準点の横位置。左端が0%、右端が100%。 */
  focusX: number;
  /** 拡大の基準点の縦位置。上端が0%、下端が100%。 */
  focusY: number;
  zoomInStartFrame?: number;
  zoomInDuration?: number;
  /** 縮小を始めるフレーム。省略時は表示区間の尺から算出します。 */
  zoomOutStartFrame?: number;
  zoomOutDuration?: number;
  showHighlight?: boolean;
  /** ハイライト中心の横位置（%）。省略時は focusX を使います。 */
  highlightX?: number;
  /** ハイライト中心の縦位置（%）。省略時は focusY を使います。 */
  highlightY?: number;
  highlightColor?: string;
  highlightWidth?: number;
  highlightHeight?: number;
  children: React.ReactNode;
}

/** 子要素を指定位置に向かって拡大・縮小し、任意で注目範囲を枠で示します。 */
export const ZoomCamera: React.FC<ZoomCameraProps> = ({
  zoomScale,
  focusX,
  focusY,
  zoomInStartFrame = 36,
  zoomInDuration = 30,
  zoomOutStartFrame,
  zoomOutDuration = 24,
  showHighlight = false,
  highlightX,
  highlightY,
  highlightColor = THEME.colors.primary,
  highlightWidth = 340,
  highlightHeight = 200,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const resolvedZoomOutStart =
    zoomOutStartFrame ??
    Math.max(
      zoomInStartFrame + zoomInDuration + 10,
      durationInFrames - zoomOutDuration - 8,
    );

  const ease = Easing.bezier(0.16, 1, 0.3, 1);

  const zoomInProgress = interpolate(
    frame,
    [zoomInStartFrame, zoomInStartFrame + zoomInDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

  const zoomOutProgress = interpolate(
    frame,
    [resolvedZoomOutStart, resolvedZoomOutStart + zoomOutDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

  const activeProgress = Math.max(0, zoomInProgress - zoomOutProgress);
  const currentScale = 1 + (zoomScale - 1) * activeProgress;

  const highlightOpacity = showHighlight
    ? interpolate(activeProgress, [0.35, 0.85], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const pulse =
    0.5 +
    0.5 * Math.sin((Math.max(0, frame - zoomInStartFrame) / 18) * Math.PI);
  const highlightRingScale = 1 + pulse * 0.025;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformOrigin: `${focusX}% ${focusY}%`,
          transform: `scale(${currentScale})`,
        }}
      >
        {children}

        {showHighlight && highlightOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: `${highlightX ?? focusX}%`,
              top: `${highlightY ?? focusY}%`,
              width: highlightWidth,
              height: highlightHeight,
              transform: `translate(-50%, -50%) scale(${highlightRingScale})`,
              borderRadius: 16,
              border: `3px solid ${highlightColor}`,
              boxShadow: `0 0 0 6px ${highlightColor}26, 0 12px 32px ${highlightColor}33`,
              opacity: highlightOpacity,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </div>
  );
};

const zoomPreviewSchema = z.object({
  zoomScale: z.number().min(1).max(4),
  focusX: z.number().min(0).max(100),
  focusY: z.number().min(0).max(100),
  showHighlight: z.boolean(),
});

function ZoomPreview(props: z.infer<typeof zoomPreviewSchema>) {
  return (
    <Background>
      <ZoomCamera {...props} highlightWidth={410} highlightHeight={100}>
        <Centered>
          <BadgePill
            label="ズームの注目箇所"
            color="#93c5fd"
            fontSize={32}
            showDot
          />
        </Centered>
      </ZoomCamera>
    </Background>
  );
}

export const ZoomCameraPreviewComposition = () => (
  <Composition
    id="ZoomCamera"
    component={ZoomPreview}
    schema={zoomPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      zoomScale: 1.6,
      focusX: 50,
      focusY: 50,
      showHighlight: true,
    }}
  />
);
