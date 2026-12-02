import { DEFAULT_FPS } from "../theme";

/**
 * 秒数をフレーム数に変換するヘルパー
 */
export const sec = (seconds: number, fps: number = DEFAULT_FPS): number => {
  return Math.round(seconds * fps);
};
