import { Composition } from "remotion";
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { THEME } from "../theme";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

/** 変更前と変更後の文言を、ひとつのカード内の2区画に並べます。 */
export function BeforeAfter({
  beforeLabel,
  before,
  afterLabel,
  after,
  accentColor,
}: {
  beforeLabel: string;
  /** 変更前の本文。改行を保持します。 */
  before: string;
  afterLabel: string;
  /** 変更後の本文。改行を保持します。 */
  after: string;
  accentColor: string;
}): ReactElement {
  return (
    <div style={{ ...panel, display: "flex", flexWrap: "wrap", gap: 24 }}>
      <section
        style={{
          flex: "1 1 16rem",
          padding: 28,
          borderRadius: 18,
          background: THEME.colors.bgDark,
        }}
      >
        <div style={{ fontSize: 25, color: THEME.colors.textMuted }}>
          {beforeLabel}
        </div>
        <div style={{ fontSize: 38, marginTop: 12, whiteSpace: "pre-line" }}>
          {before}
        </div>
      </section>
      <section
        style={{
          flex: "1 1 16rem",
          padding: 28,
          borderRadius: 18,
          border: `2px solid ${accentColor}`,
        }}
      >
        <div style={{ fontSize: 25, color: accentColor }}>{afterLabel}</div>
        <div style={{ fontSize: 38, marginTop: 12, whiteSpace: "pre-line" }}>
          {after}
        </div>
      </section>
    </div>
  );
}

const beforeAfterSchema = z.object({
  beforeLabel: z.string(),
  before: zTextarea(),
  afterLabel: z.string(),
  after: zTextarea(),
  accentColor: zColor(),
});

const BeforeAfterPreview = preview(BeforeAfter);

export const BeforeAfterPreviewComposition = () => (
  <Composition
    id="BeforeAfter"
    component={BeforeAfterPreview}
    schema={beforeAfterSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      beforeLabel: "変更前",
      before: "動画ごとに字幕の位置を調整",
      afterLabel: "変更後",
      after: "共通の字幕部品で位置を統一",
      accentColor: "#93c5fd",
    }}
  />
);
