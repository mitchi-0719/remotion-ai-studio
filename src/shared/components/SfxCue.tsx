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
