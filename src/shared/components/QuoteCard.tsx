import { Composition } from "remotion";
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

export function QuoteCard({
  quote,
  attribution,
  accentColor,
}: {
  quote: string;
  attribution: string;
  accentColor: string;
}): ReactElement {
  return (
    <figure
      style={{
        ...panel,
        margin: 0,
        borderInlineStart: `8px solid ${accentColor}`,
      }}
    >
      <blockquote
        style={{
          margin: 0,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.45,
          whiteSpace: "pre-line",
        }}
      >
        {quote}
      </blockquote>
      <figcaption style={{ marginTop: 24, color: accentColor, fontSize: 26 }}>
        {attribution}
      </figcaption>
    </figure>
  );
}

const quoteCardSchema = z.object({
  quote: zTextarea(),
  attribution: z.string(),
  accentColor: zColor(),
});

const QuoteCardPreview = preview(QuoteCard);

export const QuoteCardPreviewComposition = () => (
  <Composition
    id="QuoteCard"
    component={QuoteCardPreview}
    schema={quoteCardSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      quote: "編集の手順が見えるだけで、チームで動画を作りやすくなりました。",
      attribution: "制作チームのコメント（見本）",
      accentColor: "#a7f3d0",
    }}
  />
);
