import { z } from "zod";
import { zColor, zTextarea } from "@remotion/zod-types";
import { audioSettingsSchema } from "@shared/index";

export const StudioIntroSchema = z.object({
  // シーン秒数
  heroSec: z.number().min(2).max(15).step(0.5).describe("1. Hero 秒数"),
  studioSec: z.number().min(2).max(15).step(0.5).describe("2. Studio GUI 秒数"),
  ttsSec: z.number().min(2).max(15).step(0.5).describe("3. Multi-TTS 秒数"),
  outroSec: z.number().min(2).max(10).step(0.5).describe("4. Outro 秒数"),

  // 音声設定（共通スキーマを展開）
  ...audioSettingsSchema.shape,

  // カラーパレット
  backgroundColor: zColor().describe("ベース背景色"),
  surfaceColor: zColor().describe("カード背景色"),
  textColor: zColor().describe("メイン文字色"),
  mutedTextColor: zColor().describe("サブ文字色"),
  brandColor: zColor().describe("ブランドカラー"),
  accentColor: zColor().describe("アクセントカラー"),

  // テロップ文言
  heroBadge: z.string().describe("Hero: バッジ"),
  heroTitle: zTextarea().describe("Hero: メインタイトル"),
  heroSubtitle: zTextarea().describe("Hero: サブコピー"),
  studioStepLabel: z.string().describe("Studio: ステップラベル"),
  studioCaption: zTextarea().describe("Studio: テロップ"),
  ttsStepLabel: z.string().describe("TTS: ステップラベル"),
  ttsCaption: zTextarea().describe("TTS: テロップ"),
  outroTitle: z.string().describe("Outro: タイトル"),
  outroCommand: z.string().describe("Outro: コマンド例"),
});

export type StudioIntroProps = z.infer<typeof StudioIntroSchema>;
