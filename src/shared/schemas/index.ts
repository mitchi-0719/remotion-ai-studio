import { z } from "zod";

export const narrationEngineSchema = z.enum([
  "voicevox",
  "aivis",
  "elevenlabs",
]);

export type NarrationEngine = z.infer<typeof narrationEngineSchema>;

export const audioSettingsSchema = z.object({
  enableAudio: z.boolean().describe("BGM・SE・ナレーションを有効にする"),
  bgmVolume: z.number().min(0).max(1).step(0.01).describe("BGM 音量"),
  sfxVolume: z.number().min(0).max(1).step(0.01).describe("SE 音量"),
  narrationVolume: z
    .number()
    .min(0)
    .max(1)
    .step(0.01)
    .describe("ナレーション音量"),
  narrationEngine: narrationEngineSchema.describe("ナレーション音声エンジン"),
});

export type AudioSettingsProps = z.infer<typeof audioSettingsSchema>;

export const demoCameraSchema = z.object({
  videoFile: z.string().describe("動画ファイル名 (public/<slug>/ 配下)"),
  zoomScale: z.number().min(1).max(2.5).step(0.01).describe("ズーム倍率"),
  focusX: z.number().min(0).max(100).step(1).describe("焦点 X (%)"),
  focusY: z.number().min(0).max(100).step(1).describe("焦点 Y (%)"),
  showHighlight: z.boolean().describe("注目ハイライト枠を表示"),
  playbackRate: z.number().min(0.5).max(3).step(0.05).describe("再生速度"),
});

export type DemoCameraProps = z.infer<typeof demoCameraSchema>;
