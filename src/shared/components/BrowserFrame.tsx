import { Composition } from "remotion";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Centered } from "./previewSupport";
import { Background } from "./Background";
import { TitleCard } from "./TitleCard";
import type React from "react";
import { THEME } from "../theme";

interface BrowserFrameProps {
  /** アドレスバーに表示する文字列。ページの読み込みは行いません。 */
  url?: string;
  /** X 軸を中心にした傾き。単位は度。 */
  tiltX?: number;
  /** Y 軸を中心にした傾き。単位は度。 */
  tiltY?: number;
  scale?: number;
  opacity?: number;
  borderColor?: string;
  surfaceColor?: string;
  headerBgColor?: string;
  textMutedColor?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/** 操作デモやモック画面を、URL バー付きのブラウザ枠に収めます。 */
export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  url = "https://app.example.com",
  tiltX = 0,
  tiltY = 0,
  scale = 1,
  opacity = 1,
  borderColor = THEME.colors.border,
  surfaceColor = "#ffffff",
  headerBgColor = "#f8fafc",
  textMutedColor = "#64748b",
  children,
  style,
}) => {
  return (
    <div
      style={{
        opacity,
        transform: `perspective(1600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`,
        transformOrigin: "center bottom",
        borderRadius: 20,
        border: `1.5px solid ${borderColor}`,
        backgroundColor: surfaceColor,
        boxShadow:
          "0 36px 80px -16px rgba(15, 23, 42, 0.22), 0 14px 32px -10px rgba(37, 107, 199, 0.14)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* ウィンドウタイトルバー */}
      <div
        style={{
          height: 46,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
          backgroundColor: headerBgColor,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 8, width: 72 }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#ff5f57",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#febc2e",
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#28c840",
            }}
          />
        </div>

        <div
          style={{
            padding: "5px 22px",
            borderRadius: 8,
            backgroundColor: surfaceColor,
            border: `1px solid ${borderColor}`,
            fontFamily: THEME.fonts.mono,
            fontSize: 13,
            fontWeight: 500,
            color: textMutedColor,
            letterSpacing: "0.01em",
          }}
        >
          {url}
        </div>

        <div style={{ width: 72 }} />
      </div>

      {/* コンテンツ領域 */}
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
};

const browserPreviewSchema = z.object({
  url: z.string(),
  tiltX: z.number().min(-30).max(30),
  tiltY: z.number().min(-30).max(30),
});

function BrowserPreview(props: z.infer<typeof browserPreviewSchema>) {
  return (
    <Background>
      <Centered>
        <BrowserFrame {...props} style={{ width: 1200, height: 680 }}>
          <TitleCard title="ブラウザの表示領域" textColor="#0f172a" />
        </BrowserFrame>
      </Centered>
    </Background>
  );
}

export const BrowserFramePreviewComposition = () => (
  <Composition
    id="BrowserFrame"
    component={BrowserPreview}
    schema={browserPreviewSchema}
    durationInFrames={sec(3)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{ url: "https://app.example.com", tiltX: 0, tiltY: 0 }}
  />
);
