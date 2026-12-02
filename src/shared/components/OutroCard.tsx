import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME } from "../theme";

export interface OutroCardProps {
  title: string;
  closingCopy?: string;
  ctaText?: string;
  url?: string;
  tags?: string[];
  brandColor?: string;
  accentColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  fontFamily?: string;
}

/**
 * サービス名・締めのコピー・CTA / URL をまとめた汎用エンディングカード
 */
export const OutroCard: React.FC<OutroCardProps> = ({
  title,
  closingCopy,
  ctaText,
  url,
  tags = [],
  brandColor = "#2563eb",
  accentColor = "#06b6d4",
  surfaceColor = "#ffffff",
  textColor = "#0f172a",
  mutedTextColor = "#475569",
  fontFamily = THEME.fonts.sans,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const scale = interpolate(enter, [0, 1], [0.94, 1]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 96,
        textAlign: "center",
        gap: 28,
        fontFamily,
      }}
    >
      {closingCopy && (
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: mutedTextColor,
            whiteSpace: "pre-line",
          }}
        >
          {closingCopy}
        </div>
      )}

      <div
        style={{
          fontSize: 88,
          fontWeight: 900,
          letterSpacing: "-0.03em",
          color: textColor,
          transform: `scale(${scale})`,
        }}
      >
        {title}
      </div>

      {ctaText && (
        <div
          style={{
            padding: "18px 36px",
            borderRadius: 18,
            backgroundColor: brandColor,
            color: "#ffffff",
            fontSize: 30,
            fontWeight: 800,
            boxShadow: `0 20px 44px -12px ${brandColor}66`,
          }}
        >
          {ctaText}
        </div>
      )}

      {url && (
        <div
          style={{
            padding: "14px 30px",
            borderRadius: 14,
            backgroundColor: "#0f172a",
            color: "#f8fafc",
            fontFamily: THEME.fonts.mono,
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          <span style={{ color: accentColor }}>https://</span>
          {url.replace(/^https?:\/\//, "")}
        </div>
      )}

      {tags.length > 0 && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                padding: "10px 22px",
                borderRadius: 9999,
                backgroundColor: surfaceColor,
                border: "1.5px solid #cbd5e1",
                fontSize: 20,
                fontWeight: 700,
                color: textColor,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
