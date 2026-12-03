import { Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Centered } from "./previewSupport";
import { Background } from "./Background";
import { ProgressBar } from "./ProgressBar";
import { Fragment, type CSSProperties, type FC } from "react";
import { THEME } from "../theme";

export interface StepIndicatorProps {
  steps: string[];
  /** 現在の手順を示す0始まりの番号。それより前の手順を完了済みとして表示します。 */
  activeStepIndex: number;
  brandColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  borderColor?: string;
  fontFamily?: string;
  style?: CSSProperties;
}

/** 番号付きの手順を横に並べ、完了済み・現在・未完了を色で示します。 */
export const StepIndicator: FC<StepIndicatorProps> = ({
  steps,
  activeStepIndex,
  brandColor = "#2563eb",
  surfaceColor = "#ffffff",
  textColor = "#0f172a",
  mutedTextColor = "#64748b",
  borderColor = "#cbd5e1",
  fontFamily = THEME.fonts.sans,
  style,
}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        fontFamily,
        ...style,
      }}
    >
      {steps.map((step, i) => {
        const isActive = i === activeStepIndex;
        const isDone = i < activeStepIndex;
        return (
          <Fragment key={`${step}-${i}`}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 20px",
                borderRadius: 9999,
                backgroundColor: isActive ? brandColor : surfaceColor,
                border: `1.5px solid ${isActive || isDone ? brandColor : borderColor}`,
                color: isActive
                  ? "#ffffff"
                  : isDone
                    ? textColor
                    : mutedTextColor,
                fontSize: 20,
                fontWeight: 800,
                boxShadow: isActive
                  ? `0 12px 24px -8px ${brandColor}55`
                  : "none",
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fonts.mono,
                  fontSize: 16,
                  opacity: isActive ? 0.9 : 0.75,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{step}</span>
            </div>
            {i < steps.length - 1 && (
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: isDone ? brandColor : borderColor,
                }}
              >
                →
              </span>
            )}
          </Fragment>
        );
      })}
    </div>
  );
};

export const stepsPreviewSchema = z.object({
  steps: z.array(z.string()).min(1).max(4),
  accentColor: zColor(),
});

export function StepsPreview({
  steps,
  accentColor,
  showProgress = true,
}: z.infer<typeof stepsPreviewSchema> & { showProgress?: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <Background>
      <Centered>
        <StepIndicator
          steps={steps}
          activeStepIndex={Math.floor(
            (frame * steps.length) / durationInFrames,
          )}
          brandColor={accentColor}
        />
      </Centered>
      {showProgress && <ProgressBar color={accentColor} />}
    </Background>
  );
}

function StepIndicatorPreview(props: z.infer<typeof stepsPreviewSchema>) {
  return <StepsPreview {...props} showProgress={false} />;
}

export const StepIndicatorPreviewComposition = () => (
  <Composition
    id="StepIndicator"
    component={StepIndicatorPreview}
    schema={stepsPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      steps: ["素材を配置", "編集", "書き出し"],
      accentColor: "#2563eb",
    }}
  />
);
