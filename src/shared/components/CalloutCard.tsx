import { Composition } from "remotion";
import { zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { THEME } from "../theme";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

/** 補足・注意・完了の種類に応じて、ラベルと配色が変わる説明カードです。 */
export function CalloutCard({
  title,
  body,
  tone,
}: {
  title: string;
  body: string;
  /** info は補足、warning は注意、success は完了のラベルと配色を使います。 */
  tone: "info" | "warning" | "success";
}): ReactElement {
  const tones = {
    info: { label: "補足", color: "#93c5fd" },
    warning: { label: "注意", color: "#fcd34d" },
    success: { label: "完了", color: "#86efac" },
  };
  const { label, color } = tones[tone];
  return (
    <section style={{ ...panel, borderInlineStart: `8px solid ${color}` }}>
      <div style={{ fontSize: 26, color, fontWeight: 800 }}>{label}</div>
      <div style={{ fontSize: 46, fontWeight: 800, marginBlock: 12 }}>
        {title}
      </div>
      <div
        style={{
          fontSize: 30,
          color: THEME.colors.textMuted,
          whiteSpace: "pre-line",
        }}
      >
        {body}
      </div>
    </section>
  );
}

const calloutCardSchema = z.object({
  title: z.string(),
  body: zTextarea(),
  tone: z.enum(["info", "warning", "success"]),
});

const CalloutCardPreview = preview(CalloutCard);

export const CalloutCardPreviewComposition = () => (
  <Composition
    id="CalloutCard"
    component={CalloutCardPreview}
    schema={calloutCardSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      title: "書き出し前の確認",
      body: "プレビューを再生し、字幕の切り替わりを確認します。",
      tone: "warning",
    }}
  />
);
