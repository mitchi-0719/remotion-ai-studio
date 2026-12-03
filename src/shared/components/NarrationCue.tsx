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
import type { NarrationEngine } from "../schemas";

type NarrationSourceProps =
  | {
      /** public/ 配下の相対パスを直接指定 (例: "my-app/narration/elevenlabs/01-hook.mp3") */
      src: string;
      slug?: never;
      engine?: never;
      clip?: never;
      outSubdir?: never;
    }
  | {
      src?: never;
      /** 動画 slug (例: "my-app") */
      slug: string;
      /** 音声合成エンジン ("voicevox" | "aivis" | "elevenlabs") */
      engine: NarrationEngine;
      /** クリップファイル名 (例: "01-hook.mp3" または "01-hook") */
      clip: string;
      /** public/<slug>/ 配下のサブディレクトリ (既定: "narration") */
      outSubdir?: string;
    };

export type NarrationCueProps = NarrationSourceProps & {
  /** 現在のシーンまたはコンポジションを基準にした再生開始フレーム。 */
  from: number;
  enabled: boolean;
  /** 再生音量。1 が原音、0 以下では再生しません。 */
  volume: number;
};

/** 指定フレームからナレーション音源を再生します。音源は直接指定または動画 slug とエンジンから選べます。 */
export const NarrationCue: React.FC<NarrationCueProps> = (props) => {
  const { from, enabled, volume } = props;
  if (!enabled || volume <= 0 || from < 0) return null;

  const resolvedSrc =
    props.src ??
    `${props.slug}/${props.outSubdir ?? "narration"}/${props.engine}/${props.clip.endsWith(".mp3") ? props.clip : `${props.clip}.mp3`}`;

  return (
    <Sequence from={from}>
      <Audio src={staticFile(resolvedSrc)} volume={volume} />
    </Sequence>
  );
};

const narrationPreviewSchema = playbackSchema.extend({
  engine: z.enum(["voicevox", "aivis"]),
  startSec: z.number().nonnegative(),
});

function NarrationPreview({
  engine,
  startSec,
  ...playback
}: z.infer<typeof narrationPreviewSchema>) {
  const { fps } = useVideoConfig();
  return (
    <Background>
      <TitleCard title="NarrationCue" subtitle={engine} />
      <NarrationCue
        {...playback}
        from={Math.round(startSec * fps)}
        slug="studio-intro"
        engine={engine}
        clip="01-hero"
      />
    </Background>
  );
}

export const NarrationCuePreviewComposition = () => (
  <Composition
    id="NarrationCue"
    component={NarrationPreview}
    schema={narrationPreviewSchema}
    durationInFrames={sec(10)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      engine: "voicevox",
      enabled: true,
      volume: 0.8,
      startSec: 0.5,
    }}
  />
);
