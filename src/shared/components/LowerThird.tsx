import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringPop } from "../hooks/useMotion";
import { THEME } from "../theme";

interface LowerThirdProps {
  name: string;
  /** 名前の下に添える肩書き。省略時は名前だけを表示します。 */
  role?: string;
  accentColor?: string;
}

/** 話者名と任意の肩書きを、画面左下にフェードと移動を伴って表示します。 */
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

const lowerThirdPreviewSchema = z.object({
  name: z.string(),
  role: z.string(),
  accentColor: zColor(),
});

function LowerThirdPreview(props: z.infer<typeof lowerThirdPreviewSchema>) {
  return (
    <Background>
      <LowerThird {...props} />
    </Background>
  );
}

export const LowerThirdPreviewComposition = () => (
  <Composition
    id="LowerThird"
    component={LowerThirdPreview}
    schema={lowerThirdPreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      name: "山田 花子",
      role: "動画編集担当",
      accentColor: "#4f7cff",
    }}
  />
);
