import type React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useVideoConfig } from "remotion";

export interface BgmTrackProps {
  /** public/ 配下の相対パス (例: "common/audio/bgm-studio-pulse.mp3") */
  src: string;
  enabled: boolean;
  volume: number;
  loop?: boolean;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

/**
 * フェードイン・フェードアウト付きで BGM を再生する共通コンポーネント
 */
export const BgmTrack: React.FC<BgmTrackProps> = ({
  src,
  enabled,
  volume,
  loop = true,
  fadeInFrames = 15,
  fadeOutFrames = 45,
}) => {
  const { durationInFrames } = useVideoConfig();

  if (!enabled || volume <= 0) return null;

  return (
    <Audio
      src={staticFile(src)}
      loop={loop}
      volume={(f) => {
        if (durationInFrames <= 0) return volume;
        const safeFadeIn = Math.min(
          Math.max(0, fadeInFrames),
          durationInFrames,
        );
        const safeFadeOut = Math.min(
          Math.max(0, fadeOutFrames),
          durationInFrames,
        );
        const fadeIn =
          safeFadeIn > 0
            ? interpolate(f, [0, safeFadeIn], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;
        const fadeOutStart = durationInFrames - safeFadeOut;
        const fadeOut =
          safeFadeOut > 0 && fadeOutStart < durationInFrames
            ? interpolate(f, [fadeOutStart, durationInFrames], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;
        return volume * Math.min(fadeIn, fadeOut);
      }}
    />
  );
};
