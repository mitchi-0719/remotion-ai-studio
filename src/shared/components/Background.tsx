import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import React from "react";
import { AbsoluteFill } from "remotion";
import { THEME } from "../theme";

interface BackgroundProps {
  from?: string;
  to?: string;
  showGrid?: boolean;
  children?: React.ReactNode;
}

export const Background: React.FC<BackgroundProps> = ({
  from = THEME.colors.bgDark,
  to = THEME.colors.bgSurface,
  showGrid = true,
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 20% 20%, ${to} 0%, ${from} 75%)`,
        fontFamily: THEME.fonts.sans,
        color: THEME.colors.text,
      }}
    >
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            opacity: 0.6,
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};

const backgroundPreviewSchema = z.object({
  from: zColor(),
  to: zColor(),
  showGrid: z.boolean(),
});

export const BackgroundPreviewComposition = () => (
  <Composition
    id="Background"
    component={Background}
    schema={backgroundPreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{ from: "#0b1020", to: "#141c33", showGrid: true }}
  />
);
