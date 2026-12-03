import { Composition } from "remotion";
import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS } from "../theme";
import { sec } from "../utils/timing";
import { preview } from "./previewSupport";
import { THEME } from "../theme";
import { panel } from "./presentationPanel";
import type { ReactElement } from "react";

/** ショートカットキーを指定順にキーキャップとして並べ、操作名を添えます。 */
export function ShortcutKeys({
  keys,
  label,
  accentColor,
}: {
  /** 画面上で左から右に表示するキー名の配列。 */
  keys: string[];
  label: string;
  accentColor: string;
}): ReactElement {
  return (
    <section style={{ ...panel, textAlign: "center" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 14,
          justifyContent: "center",
        }}
      >
        {keys.map((key, index) => (
          <kbd
            key={`${key}-${index}`}
            style={{
              font: `700 48px ${THEME.fonts.mono}`,
              border: `2px solid ${accentColor}`,
              borderBottomWidth: 6,
              borderRadius: 14,
              padding: "14px 22px",
              color: accentColor,
            }}
          >
            {key}
          </kbd>
        ))}
      </div>
      <div style={{ fontSize: 30, marginTop: 20 }}>{label}</div>
    </section>
  );
}

const shortcutKeysSchema = z.object({
  keys: z.array(z.string()).min(1).max(6),
  label: z.string(),
  accentColor: zColor(),
});

const ShortcutKeysPreview = preview(ShortcutKeys);

export const ShortcutKeysPreviewComposition = () => (
  <Composition
    id="ShortcutKeys"
    component={ShortcutKeysPreview}
    schema={shortcutKeysSchema}
    durationInFrames={sec(4)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      keys: ["⌘", "Shift", "S"],
      label: "名前を付けて保存",
      accentColor: "#93c5fd",
    }}
  />
);
