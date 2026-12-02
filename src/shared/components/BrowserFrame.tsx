import type React from "react";
import { THEME } from "../theme";

interface BrowserFrameProps {
  url?: string;
  tiltX?: number;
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

/**
 * macOS 風ウィンドウヘッダーと 3D チルトに対応した汎用ブラウザ枠
 */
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
