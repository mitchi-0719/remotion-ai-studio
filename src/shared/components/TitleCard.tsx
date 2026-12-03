import { Composition } from "remotion";
import { zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringPop } from "../hooks/useMotion";
import { THEME } from "../theme";

interface TitleCardProps {
  badge?: string;
  /** メインタイトル。改行を保持します。 */
  title: string;
  /** タイトルの下の補足文。省略時は表示しません。 */
  subtitle?: string;
  accentColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  badgeBackgroundColor?: string;
  align?: "center" | "left";
}

/** 動画や章の冒頭に、タイトルと任意のバッジ・サブコピーを表示します。 */
export const TitleCard: React.FC<TitleCardProps> = ({
  badge,
  title,
  subtitle,
  accentColor = THEME.colors.accent,
  textColor = THEME.colors.text,
  mutedTextColor = THEME.colors.textMuted,
  badgeBackgroundColor,
  align = "center",
}) => {
  // 0フレーム目が完全透明にならないよう、バッジとタイトルは先行立ち上げにする
  const badgeMotion = useSpringPop({ delay: -8, offsetY: 16 });
  const titleMotion = useSpringPop({ delay: -6, offsetY: 28 });
  const subMotion = useSpringPop({ delay: 6, offsetY: 20 });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: align === "center" ? "center" : "flex-start",
        padding: "0 96px",
        textAlign: align,
        fontFamily: THEME.fonts.sans,
      }}
    >
      {badge && (
        <div
          style={{
            opacity: badgeMotion.opacity,
            transform: `translateY(${badgeMotion.translateY}px)`,
            display: "inline-flex",
            alignItems: "center",
            padding: "10px 24px",
            borderRadius: THEME.radius.pill,
            border: `1px solid ${accentColor}`,
            backgroundColor: badgeBackgroundColor ?? `${accentColor}1f`,
            color: accentColor,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.08em",
            marginBottom: 28,
          }}
        >
          {badge}
        </div>
      )}

      <h1
        style={{
          margin: 0,
          opacity: titleMotion.opacity,
          transform: `translateY(${titleMotion.translateY}px) scale(${titleMotion.scale})`,
          fontSize: 82,
          fontWeight: 800,
          lineHeight: 1.2,
          color: textColor,
          maxWidth: 1400,
          whiteSpace: "pre-line",
        }}
      >
        {title}
      </h1>

      {subtitle && (
        <p
          style={{
            margin: "28px 0 0",
            opacity: subMotion.opacity,
            transform: `translateY(${subMotion.translateY}px)`,
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.5,
            color: mutedTextColor,
            maxWidth: 1100,
            whiteSpace: "pre-line",
          }}
        >
          {subtitle}
        </p>
      )}
    </AbsoluteFill>
  );
};

const titlePreviewSchema = z.object({
  badge: z.string(),
  title: zTextarea(),
  subtitle: zTextarea(),
});

function TitlePreview(props: z.infer<typeof titlePreviewSchema>) {
  return (
    <Background>
      <TitleCard {...props} />
    </Background>
  );
}

export const TitleCardPreviewComposition = () => (
  <Composition
    id="TitleCard"
    component={TitlePreview}
    schema={titlePreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      badge: "COMPONENT PREVIEW",
      title: "TitleCard プレビュー",
      subtitle: "共通コンポーネント単体の見た目を確認できます",
    }}
  />
);
