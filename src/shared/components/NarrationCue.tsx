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
  from: number;
  enabled: boolean;
  volume: number;
};

/**
 * 指定フレームからナレーション音声を再生する共通コンポーネント
 */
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
