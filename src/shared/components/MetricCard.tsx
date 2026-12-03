import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

export function MetricCard({
  label,
  value,
  unit,
  accentColor,
  durationSec,
}: {
  label: string;
  value: number;
  unit: string;
  accentColor: string;
  durationSec: number;
}): ReactElement {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amount =
    durationSec === 0
      ? value
      : interpolate(frame, [0, durationSec * fps], [0, value], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
  return (
    <section style={{ ...panel, textAlign: "center" }}>
      <div style={{ fontSize: 30, color: THEME.colors.textMuted }}>{label}</div>
      <div
        style={{
          fontSize: 112,
          color: accentColor,
          fontWeight: 900,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 2 }).format(
          amount,
        )}
        <span style={{ fontSize: 46 }}>{unit}</span>
      </div>
    </section>
  );
}

const metricCardSchema = z.object({
  label: z.string(),
  value: z.number(),
  unit: z.string(),
  accentColor: zColor(),
  durationSec: z.number().min(0).max(30),
});

const MetricCardPreview = preview(MetricCard);

export const MetricCardPreviewComposition = () => (
  <Composition
    id="MetricCard"
    component={MetricCardPreview}
    schema={metricCardSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      label: "作業時間の削減",
      value: 42,
      unit: "%",
      accentColor: "#22d3ee",
      durationSec: 1.2,
    }}
  />
);
