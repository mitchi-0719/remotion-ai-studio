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
  /** 現在のシーンまたはコンポジションを基準にした再生開始フレーム。 */
  from: number;
  /** public/ 配下の相対パス。例: common/sfx/sfx-pop.mp3。 */
  src: string;
  enabled: boolean;
  volume: number;
  /** 効果音を再生できる区間の長さ。区間より長い素材は末尾が切れます。 */
  durationInFrames?: number;
}

/** 指定フレームから短い効果音を一度再生します。 */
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
