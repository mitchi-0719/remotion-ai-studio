import { Composition } from "remotion";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { playbackSchema } from "./previewSupport";
import { Background } from "./Background";
import { TitleCard } from "./TitleCard";
import type React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useVideoConfig } from "remotion";

export interface BgmTrackProps {
  /** public/ 配下の相対パス (例: "common/bgm/bgm-studio-pulse.mp3") */
  src: string;
  enabled: boolean;
  /** 基準音量。1 が原音、0 以下では再生しません。 */
  volume: number;
  loop?: boolean;
  /** 冒頭のフェードインの長さ。単位はフレームで、0 なら即時に基準音量になります。 */
  fadeInFrames?: number;
  /** 末尾のフェードアウトの長さ。単位はフレームで、0 ならフェードアウトしません。 */
  fadeOutFrames?: number;
}

/** BGM を再生し、現在の表示区間の前後で音量をフェードさせます。 */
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

const bgmPreviewSchema = playbackSchema.extend({
  src: z.string(),
  loop: z.boolean(),
  fadeInFrames: z.number().int().nonnegative(),
  fadeOutFrames: z.number().int().nonnegative(),
});

function BgmPreview(props: z.infer<typeof bgmPreviewSchema>) {
  return (
    <Background>
      <TitleCard title="BgmTrack" subtitle="再生してフェードを確認" />
      <BgmTrack {...props} />
    </Background>
  );
}

export const BgmTrackPreviewComposition = () => (
  <Composition
    id="BgmTrack"
    component={BgmPreview}
    schema={bgmPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      src: "common/bgm/bgm-studio-pulse.mp3",
      enabled: true,
      volume: 0.4,
      loop: true,
      fadeInFrames: 30,
      fadeOutFrames: 45,
    }}
  />
);
