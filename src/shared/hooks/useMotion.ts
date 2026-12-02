import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface FadeInOutOptions {
  fadeInFrames?: number;
  fadeOutFrames?: number;
  durationInFrames?: number;
}

/**
 * 現在の Sequence 内でフェードイン・フェードアウトの opacity を返すフック
 */
export const useFadeInOut = ({
  fadeInFrames = 12,
  fadeOutFrames = 12,
  durationInFrames,
}: FadeInOutOptions = {}): number => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const total = durationInFrames ?? config.durationInFrames;
  if (total <= 0) return 1;

  const safeFadeIn = Math.min(Math.max(0, fadeInFrames), total);
  const safeFadeOut = Math.min(Math.max(0, fadeOutFrames), total);

  const fadeIn =
    safeFadeIn > 0
      ? interpolate(frame, [0, safeFadeIn], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const fadeOutStart = total - safeFadeOut;
  const fadeOut =
    safeFadeOut > 0 && fadeOutStart < total
      ? interpolate(frame, [fadeOutStart, total], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return Math.min(fadeIn, fadeOut);
};

interface SpringPopOptions {
  delay?: number;
  damping?: number;
  stiffness?: number;
  offsetY?: number;
}

/**
 * 要素が下からふわっとポップインするスプリングアニメーション用フック
 */
export const useSpringPop = ({
  delay = 0,
  damping = 14,
  stiffness = 140,
  offsetY = 32,
}: SpringPopOptions = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping, stiffness },
  });

  return {
    progress,
    opacity: interpolate(progress, [0, 0.5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    translateY: interpolate(progress, [0, 1], [offsetY, 0]),
    scale: interpolate(progress, [0, 1], [0.94, 1]),
  };
};
