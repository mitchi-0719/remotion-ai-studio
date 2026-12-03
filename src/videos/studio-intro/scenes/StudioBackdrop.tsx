import type React from "react";
import { AbsoluteFill } from "remotion";
import { THEME } from "@shared/index";

export const StudioBackdrop: React.FC<{
  backgroundColor: string;
  brandColor: string;
  accentColor: string;
  children: React.ReactNode;
}> = ({ backgroundColor, brandColor, accentColor, children }) => (
  <AbsoluteFill
    style={{
      backgroundColor,
      backgroundImage: `radial-gradient(${brandColor}24 1.5px, transparent 1.5px)`,
      backgroundSize: "34px 34px",
      fontFamily: THEME.fonts.sans,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -220,
        right: -180,
        width: 680,
        height: 680,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${brandColor}20 0%, transparent 70%)`,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: -240,
        left: -180,
        width: 640,
        height: 640,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${accentColor}1E 0%, transparent 70%)`,
        pointerEvents: "none",
      }}
    />
    {children}
  </AbsoluteFill>
);
