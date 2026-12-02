import { loadFont } from "@remotion/google-fonts/NotoSansJP";

const { fontFamily: notoSansJp } = loadFont("normal", {
  weights: ["400", "500", "700", "800", "900"],
  ignoreTooManyRequestsWarning: true,
});

export const DEFAULT_FPS = 30;

export const VIDEO_PRESETS = {
  landscape1080p: { width: 1920, height: 1080, fps: DEFAULT_FPS },
  vertical1080p: { width: 1080, height: 1920, fps: DEFAULT_FPS },
  square1080p: { width: 1080, height: 1080, fps: DEFAULT_FPS },
} as const;

export const THEME = {
  colors: {
    bgDark: "#0B1020",
    bgSurface: "#141C33",
    primary: "#4F7CFF",
    accent: "#22D3EE",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    border: "rgba(255, 255, 255, 0.14)",
  },
  fonts: {
    sans: `${notoSansJp}, "Hiragino Kaku Gothic ProN", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
    mono: '"SFMono-Regular", Menlo, Monaco, Consolas, monospace',
  },
  radius: {
    md: 16,
    lg: 24,
    pill: 9999,
  },
} as const;
