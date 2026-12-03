import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

/** 項目を並べ、指定した秒間隔で上から順に完了状態へ切り替えます。 */
export function Checklist({
  items,
  accentColor,
  intervalSec,
}: {
  items: string[];
  accentColor: string;
  /** 次の項目が完了するまでの秒数。0 では全項目が最初から完了状態です。 */
  intervalSec: number;
}): ReactElement {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const completed =
    intervalSec === 0 ? items.length : Math.floor(frame / (intervalSec * fps));
  return (
    <ul
      style={{
        ...panel,
        margin: 0,
        listStyle: "none",
        display: "grid",
        gap: 18,
      }}
    >
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          style={{
            display: "flex",
            gap: 18,
            alignItems: "baseline",
            fontSize: 38,
          }}
        >
          <span
            style={{
              color: index < completed ? accentColor : THEME.colors.textMuted,
              width: 42,
              flexShrink: 0,
            }}
          >
            {index < completed ? "✓" : "○"}
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

const checklistSchema = z.object({
  items: z.array(z.string()).min(1).max(5),
  accentColor: zColor(),
  intervalSec: z.number().min(0).max(10),
});

const ChecklistPreview = preview(Checklist);

export const ChecklistPreviewComposition = () => (
  <Composition
    id="Checklist"
    component={ChecklistPreview}
    schema={checklistSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      items: ["素材を確認", "字幕を調整", "書き出しを確認"],
      accentColor: "#86efac",
      intervalSec: 1,
    }}
  />
);
