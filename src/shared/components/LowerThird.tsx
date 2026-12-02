import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringPop } from "../hooks/useMotion";
import { THEME } from "../theme";

interface LowerThirdProps {
  name: string;
  role?: string;
  accentColor?: string;
}

/**
 * 話者・トピック紹介用のローワーサード（左下帯テロップ）
 */
export const LowerThird: React.FC<LowerThirdProps> = ({
  name,
  role,
  accentColor = THEME.colors.primary,
}) => {
  const motion = useSpringPop({ delay: 0, offsetY: 24 });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-start",
        padding: "0 0 80px 80px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity: motion.opacity,
          transform: `translateY(${motion.translateY}px)`,
          display: "flex",
          alignItems: "stretch",
          backgroundColor: "rgba(20, 28, 51, 0.92)",
          borderRadius: THEME.radius.md,
          overflow: "hidden",
          border: `1px solid ${THEME.colors.border}`,
          fontFamily: THEME.fonts.sans,
        }}
      >
        <div style={{ width: 10, backgroundColor: accentColor }} />
        <div style={{ padding: "18px 32px" }}>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: THEME.colors.text,
            }}
          >
            {name}
          </div>
          {role && (
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                color: THEME.colors.textMuted,
                marginTop: 4,
              }}
            >
              {role}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
