import { Composition } from "remotion";
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Centered } from "./previewSupport";
import { Background } from "./Background";
import { BadgePill } from "./BadgePill";
import type React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";

export interface FeatureGridItem {
  badge?: string;
  title: string;
  description: string;
  footer?: string;
  accentColor?: string;
}

export interface FeatureGridProps {
  items: FeatureGridItem[];
  columns?: 2 | 3 | 4;
  /** 強調するカードの0始まりの番号。all で全件を強調し、省略時は通常表示です。 */
  activeIndex?: number | "all";
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  brandColor?: string;
  borderColor?: string;
  /** カードの登場をずらす間隔。単位はフレーム。 */
  staggerFrames?: number;
  /** 先頭カードが登場を始めるフレーム。 */
  startFrame?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
}

/** 機能や比較項目を2〜4列のカードで表示し、登場時の時間差と強調を設定できます。 */
export const FeatureGrid: React.FC<FeatureGridProps> = ({
  items,
  columns = 3,
  activeIndex,
  surfaceColor = "#ffffff",
  textColor = "#0f172a",
  mutedTextColor = "#475569",
  brandColor = "#2563eb",
  borderColor = "#dbe4f0",
  staggerFrames = 8,
  startFrame = 0,
  fontFamily = THEME.fonts.sans,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: 28,
        width: "100%",
        fontFamily,
        ...style,
      }}
    >
      {items.map((item, i) => {
        const p = spring({
          frame: frame - (startFrame + i * staggerFrames),
          fps,
          config: { damping: 16, stiffness: 150 },
        });
        const opacity = interpolate(p, [0, 0.5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const translateY = interpolate(p, [0, 1], [24, 0]);
        const isHighlighted = activeIndex === "all" || activeIndex === i;
        const cardAccent = item.accentColor ?? brandColor;

        return (
          <div
            key={`${item.title}-${i}`}
            style={{
              opacity,
              transform: `translateY(${translateY}px) scale(${isHighlighted ? 1.02 : 0.99})`,
              backgroundColor: surfaceColor,
              borderRadius: 24,
              padding: 34,
              border: isHighlighted
                ? `3px solid ${cardAccent}`
                : `1.5px solid ${borderColor}`,
              boxShadow: isHighlighted
                ? `0 24px 48px -12px ${cardAccent}33`
                : "0 12px 28px -12px rgba(15, 23, 42, 0.08)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {item.badge && (
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "6px 14px",
                  borderRadius: 9999,
                  backgroundColor: `${cardAccent}18`,
                  color: cardAccent,
                  fontSize: 18,
                  fontWeight: 800,
                  fontFamily: THEME.fonts.mono,
                }}
              >
                {item.badge}
              </div>
            )}
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: textColor,
                lineHeight: 1.25,
              }}
            >
              {item.title}
            </div>
            <div
              style={{
                fontSize: 22,
                lineHeight: 1.55,
                color: mutedTextColor,
                whiteSpace: "pre-line",
                flex: 1,
              }}
            >
              {item.description}
            </div>
            {item.footer && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  backgroundColor: isHighlighted
                    ? `${cardAccent}14`
                    : "#f1f5f9",
                  color: isHighlighted ? cardAccent : textColor,
                  fontFamily: THEME.fonts.mono,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {item.footer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const cardsPreviewSchema = z.object({
  items: z
    .array(
      z.object({
        badge: z.string(),
        title: z.string(),
        description: zTextarea(),
      }),
    )
    .length(3),
  accentColor: zColor(),
});

export function CardsPreview({
  items,
  accentColor,
  showBadge = true,
}: z.infer<typeof cardsPreviewSchema> & { showBadge?: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const activeIndex = Math.floor((frame * items.length) / durationInFrames);
  return (
    <Background>
      <Centered>
        <FeatureGrid
          items={items}
          activeIndex={activeIndex}
          brandColor={accentColor}
        />
        {showBadge && (
          <div style={{ marginTop: 48 }}>
            <BadgePill
              label={items[activeIndex].badge}
              color={accentColor}
              showDot
            />
          </div>
        )}
      </Centered>
    </Background>
  );
}

function FeatureGridPreview(props: z.infer<typeof cardsPreviewSchema>) {
  return <CardsPreview {...props} showBadge={false} />;
}

export const FeatureGridPreviewComposition = () => (
  <Composition
    id="FeatureGrid"
    component={FeatureGridPreview}
    schema={cardsPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      items: [
        {
          badge: "素材",
          title: "素材を配置",
          description: "画像や操作デモを取り込む",
        },
        {
          badge: "編集",
          title: "テロップを調整",
          description: "文言や配色を確認する",
        },
        {
          badge: "出力",
          title: "書き出し",
          description: "MP4 で仕上がりを確認する",
        },
      ],
      accentColor: "#2563eb",
    }}
  />
);
