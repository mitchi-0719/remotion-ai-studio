import { Fragment, type CSSProperties, type FC } from "react";
import { THEME } from "../theme";

export interface StepIndicatorProps {
  steps: string[];
  activeStepIndex: number;
  brandColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  borderColor?: string;
  fontFamily?: string;
  style?: CSSProperties;
}

/**
 * 「STEP 01 → STEP 02 → STEP 03」の進行状況を示すインジケーター
 */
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
