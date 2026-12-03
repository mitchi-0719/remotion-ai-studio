import { Composition } from "remotion";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { Background } from "./Background";
import { TitleCard } from "./TitleCard";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Video } from "@remotion/media";
import { continueRender, delayRender, staticFile } from "remotion";

export interface DemoMediaSlotProps {
  /** public/ 配下のディレクトリ接頭辞 (例: "my-app" -> "my-app/<videoFile>") */
  basePath?: string;
  /** 動画ファイル名または public/ からの相対パス */
  videoFile: string;
  /** 再生速度の倍率。1 が素材本来の速度です。 */
  playbackRate?: number;
  muted?: boolean;
  objectFit?: "contain" | "cover" | "fill";
  /** 動画が空欄・未配置、または存在確認中に表示する要素。 */
  fallback: React.ReactNode;
}

/** 動画ファイルがあれば再生し、未設定や読み込み前は指定の代替画面を表示します。 */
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

const mediaPreviewSchema = z.object({
  videoFile: z.string().describe("public/ からの相対パス。空欄で代替表示"),
  playbackRate: z.number().min(0.25).max(4),
  muted: z.boolean(),
  objectFit: z.enum(["contain", "cover", "fill"]),
});

export function MediaFallback() {
  return (
    <Background showGrid={false}>
      <TitleCard
        badge="デモ素材未設定"
        title="操作画面の見本"
        subtitle="Props の videoFile に動画を指定できます"
      />
    </Background>
  );
}

function MediaPreview(props: z.infer<typeof mediaPreviewSchema>) {
  return (
    <Background>
      <DemoMediaSlot
        key={props.videoFile}
        {...props}
        fallback={<MediaFallback />}
      />
    </Background>
  );
}

export const DemoMediaSlotPreviewComposition = () => (
  <Composition
    id="DemoMediaSlot"
    component={MediaPreview}
    schema={mediaPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      videoFile: "",
      playbackRate: 1,
      muted: true,
      objectFit: "contain",
    }}
  />
);
