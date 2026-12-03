import { z } from "zod";
import { useVideoConfig } from "remotion";
import {
  Background,
  BgmTrack,
  NarrationCue,
  SfxCue,
  TitleCard,
} from "@shared/index";

const playbackSchema = z.object({
  enabled: z.boolean(),
  volume: z.number().min(0).max(1),
});

export const narrationPreviewSchema = playbackSchema.extend({
  engine: z.enum(["voicevox", "aivis"]),
  startSec: z.number().nonnegative(),
});

export function NarrationPreview({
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

export const sfxPreviewSchema = playbackSchema.extend({
  src: z.string(),
  startSec: z.number().nonnegative(),
});

export function SfxPreview({
  startSec,
  ...props
}: z.infer<typeof sfxPreviewSchema>) {
  const { fps } = useVideoConfig();
  return (
    <Background>
      <TitleCard title="SfxCue" subtitle={`${startSec} 秒の位置で効果音`} />
      <SfxCue {...props} from={Math.round(startSec * fps)} />
    </Background>
  );
}

export const bgmPreviewSchema = playbackSchema.extend({
  src: z.string(),
  loop: z.boolean(),
  fadeInFrames: z.number().int().nonnegative(),
  fadeOutFrames: z.number().int().nonnegative(),
});

export function BgmPreview(props: z.infer<typeof bgmPreviewSchema>) {
  return (
    <Background>
      <TitleCard title="BgmTrack" subtitle="再生してフェードを確認" />
      <BgmTrack {...props} />
    </Background>
  );
}
