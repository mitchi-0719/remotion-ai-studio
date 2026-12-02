import React from "react";
import { AbsoluteFill } from "remotion";
import { useFadeInOut } from "../hooks/useMotion";
import { THEME } from "../theme";

interface SubtitleProps {
  text: string;
  bottomOffset?: number;
}

/**
 * 画面下部に表示する共通テロップ（字幕）コンポーネント
 */
export const Subtitle: React.FC<SubtitleProps> = ({
  text,
  bottomOffset = 72,
}) => {
  const opacity = useFadeInOut({ fadeInFrames: 8, fadeOutFrames: 8 });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: bottomOffset,
        paddingLeft: 64,
        paddingRight: 64,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          backgroundColor: "rgba(11, 16, 32, 0.84)",
          border: `1px solid ${THEME.colors.border}`,
          borderRadius: THEME.radius.md,
          padding: "18px 34px",
          fontFamily: THEME.fonts.sans,
          fontSize: 36,
          fontWeight: 700,
          color: THEME.colors.text,
          lineHeight: 1.4,
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.35)",
          maxWidth: "90%",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
