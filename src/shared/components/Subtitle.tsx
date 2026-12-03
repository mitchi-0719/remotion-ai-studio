import { Composition } from "remotion";
import { zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import React from "react";
import { AbsoluteFill } from "remotion";
import { useFadeInOut } from "../hooks/useMotion";
import { THEME } from "../theme";

interface SubtitleProps {
  text: string;
  /** 画面下端から字幕帯までの余白。単位はピクセル。 */
  bottomOffset?: number;
}

/** 画面下の中央に字幕帯を表示し、表示区間の前後でフェードさせます。 */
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

const subtitlePreviewSchema = z.object({
  text: zTextarea(),
  bottomOffset: z.number().nonnegative(),
});

function SubtitlePreview(props: z.infer<typeof subtitlePreviewSchema>) {
  return (
    <Background>
      <Subtitle {...props} />
    </Background>
  );
}

export const SubtitlePreviewComposition = () => (
  <Composition
    id="Subtitle"
    component={SubtitlePreview}
    schema={subtitlePreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      text: "字幕の出入りを確認します。",
      bottomOffset: 72,
    }}
  />
);
