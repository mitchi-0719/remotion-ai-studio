import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Video } from "@remotion/media";
import { continueRender, delayRender, staticFile } from "remotion";

export interface DemoMediaSlotProps {
  /** public/ 配下のディレクトリ接頭辞 (例: "my-app" -> "my-app/<videoFile>") */
  basePath?: string;
  /** 動画ファイル名または public/ からの相対パス */
  videoFile: string;
  playbackRate?: number;
  muted?: boolean;
  objectFit?: "contain" | "cover" | "fill";
  fallback: React.ReactNode;
}

/**
 * public/<basePath>/<videoFile> が配置されていれば実動画を再生し、
 * 未配置の場合はモックUI（fallback）を表示する共通スロット
 */
export const DemoMediaSlot: React.FC<DemoMediaSlotProps> = ({
  basePath,
  videoFile,
  playbackRate = 1,
  muted = true,
  objectFit = "contain",
  fallback,
}) => {
  const trimmed = videoFile.trim();
  const normalizedBase = basePath?.replace(/^\/+|\/+$/g, "");
  const assetPath = trimmed
    ? normalizedBase
      ? `${normalizedBase}/${trimmed.replace(/^\/+/, "")}`
      : trimmed.replace(/^\/+/, "")
    : "";

  const [exists, setExists] = useState<boolean | null>(
    assetPath ? null : false,
  );
  const handleRef = useRef<number | null>(null);

  useEffect(() => {
    if (!assetPath) {
      setExists(false);
      return;
    }

    let cancelled = false;
    const handle = delayRender(`Check demo video: ${assetPath}`);
    handleRef.current = handle;

    const finish = (found: boolean) => {
      if (!cancelled) {
        setExists(found);
      }
      if (handleRef.current !== null) {
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };

    const url = staticFile(assetPath);
    fetch(url, { method: "HEAD" })
      .then((res) => {
        const contentType = res.headers.get("content-type") ?? "";
        const isValidMedia =
          res.ok && !contentType.toLowerCase().includes("text/html");
        finish(isValidMedia);
      })
      .catch(() => {
        finish(false);
      });

    return () => {
      cancelled = true;
      if (handleRef.current !== null) {
        continueRender(handleRef.current);
        handleRef.current = null;
      }
    };
  }, [assetPath]);

  if (exists === true && assetPath) {
    return (
      <Video
        src={staticFile(assetPath)}
        muted={muted}
        playbackRate={playbackRate}
        objectFit={objectFit}
        style={{
          width: "100%",
          height: "100%",
        }}
      />
    );
  }

  return <>{fallback}</>;
};
