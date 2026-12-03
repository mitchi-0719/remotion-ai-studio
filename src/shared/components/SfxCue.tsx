import { Composition, useVideoConfig } from "remotion";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { playbackSchema } from "./previewSupport";
import { Background } from "./Background";
import { TitleCard } from "./TitleCard";
import type React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";

export interface SfxCueProps {
  from: number;
  src: string;
  enabled: boolean;
  volume: number;
  durationInFrames?: number;
}

/**
 * 指定フレームで効果音（SE）を1回鳴らす共通コンポーネント
 */
export const SfxCue: React.FC<SfxCueProps> = ({
  from,
  src,
  enabled,
  volume,
  durationInFrames = 30,
}) => {
  if (!enabled || volume <= 0 || from < 0) return null;

  return (
    <Sequence from={from} durationInFrames={durationInFrames}>
      <Audio src={staticFile(src)} volume={volume} />
    </Sequence>
  );
};

const sfxPreviewSchema = playbackSchema.extend({
  src: z.string(),
  startSec: z.number().nonnegative(),
});

function SfxPreview({ startSec, ...props }: z.infer<typeof sfxPreviewSchema>) {
  const { fps } = useVideoConfig();
  return (
    <Background>
      <TitleCard title="SfxCue" subtitle={`${startSec} 秒の位置で効果音`} />
      <SfxCue {...props} from={Math.round(startSec * fps)} />
    </Background>
  );
}

export const SfxCuePreviewComposition = () => (
  <Composition
    id="SfxCue"
    component={SfxPreview}
    schema={sfxPreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      src: "common/sfx/sfx-pop.mp3",
      enabled: true,
      volume: 0.5,
      startSec: 1,
    }}
  />
);
