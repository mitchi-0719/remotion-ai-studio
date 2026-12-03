// scripts/new-video.mjs
import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];

if (!slug || !/^[a-z]+(?:-[a-z]+)*$/.test(slug)) {
  console.error(
    "使い方: pnpm new:video <slug>（英小文字とハイフンのみ・先頭末尾ハイフン不可）",
  );
  console.error("例:     pnpm new:video my-product-launch");
  process.exit(1);
}

const pascal = slug
  .split("-")
  .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
  .join("");

const videoDir = path.resolve("src/videos", slug);
const scenesDir = path.join(videoDir, "scenes");
const publicDir = path.resolve("public", slug);
const outDir = path.resolve("out", slug);

if (fs.existsSync(videoDir)) {
  console.error(`エラー: 既に存在します -> ${videoDir}`);
  process.exit(1);
}

fs.mkdirSync(scenesDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

// 1. schema.ts（Remotion Studio の Props パネル編集用）
const schemaCode = `import { z } from "zod";
import { zColor, zTextarea } from "@remotion/zod-types";
import { audioSettingsSchema } from "@shared/index";

export const ${pascal}Schema = z.object({
  title: zTextarea().describe("メインタイトル"),
  subtitle: zTextarea().describe("サブコピー"),
  backgroundColor: zColor().describe("背景色"),
  textColor: zColor().describe("文字色"),
  accentColor: zColor().describe("アクセント色"),
  introSec: z.number().min(1).max(30).step(0.5).describe("イントロ秒数"),
  outroSec: z.number().min(1).max(30).step(0.5).describe("アウトロ秒数"),
  ...audioSettingsSchema.shape,
});

export type ${pascal}Props = z.infer<typeof ${pascal}Schema>;
`;

// 2. index.tsx（タイムライン本体 + props連動の総尺計算）
const indexCode = `import type React from "react";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Composition, Folder, Sequence } from "remotion";
import { BgmTrack, DEFAULT_FPS, THEME, VIDEO_PRESETS, sec } from "@shared/index";
import { ${pascal}Schema, type ${pascal}Props } from "./schema";

export const calculate${pascal}Metadata: CalculateMetadataFunction<${pascal}Props> = ({
  props,
}) => {
  const totalSec = props.introSec + props.outroSec;
  return {
    durationInFrames: sec(totalSec, DEFAULT_FPS),
    fps: DEFAULT_FPS,
  };
};

export const ${pascal}Video: React.FC<${pascal}Props> = ({
  title,
  subtitle,
  backgroundColor,
  textColor,
  accentColor,
  introSec,
  outroSec,
  enableAudio,
  bgmVolume,
}) => {
  const introFrames = sec(introSec, DEFAULT_FPS);
  const outroFrames = sec(outroSec, DEFAULT_FPS);

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        color: textColor,
        fontFamily: THEME.fonts.sans,
      }}
    >
      <BgmTrack
        src="common/bgm/bgm-studio-pulse.mp3"
        enabled={enableAudio}
        volume={bgmVolume}
      />

      <Sequence durationInFrames={introFrames} name="Intro">
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: 80,
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: 84,
              fontWeight: 800,
              margin: 0,
              whiteSpace: "pre-line",
            }}
          >
            {title}
          </h1>
          <p
            style={{
              fontSize: 36,
              color: accentColor,
              marginTop: 24,
              whiteSpace: "pre-line",
            }}
          >
            {subtitle}
          </p>
        </AbsoluteFill>
      </Sequence>

      <Sequence from={introFrames} durationInFrames={outroFrames} name="Outro">
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 56, fontWeight: 700, whiteSpace: "pre-line" }}>
            {title}
          </p>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export const ${pascal}Compositions = () => (
  <Folder name="${pascal}">
    <Composition
      id="${pascal}"
      component={${pascal}Video}
      schema={${pascal}Schema}
      calculateMetadata={calculate${pascal}Metadata}
      {...VIDEO_PRESETS.landscape1080p}
      durationInFrames={sec(10)}
      defaultProps={{
        title: "${pascal}",
        subtitle: "ここにサブコピーを入力",
        backgroundColor: "#0f172a",
        textColor: "#f8fafc",
        accentColor: "#38bdf8",
        introSec: 5,
        outroSec: 5,
        enableAudio: true,
        bgmVolume: 0.12,
        sfxVolume: 0.38,
        narrationVolume: 0.95,
        narrationEngine: "voicevox",
      }}
    />
  </Folder>
);
`;

fs.writeFileSync(path.join(videoDir, "schema.ts"), schemaCode, "utf8");
fs.writeFileSync(path.join(videoDir, "index.tsx"), indexCode, "utf8");
fs.writeFileSync(path.join(scenesDir, ".gitkeep"), "", "utf8");
fs.writeFileSync(path.join(publicDir, ".gitkeep"), "", "utf8");
fs.writeFileSync(path.join(outDir, ".gitkeep"), "", "utf8");

console.log(`作成完了:
  - src/videos/${slug}/schema.ts
  - src/videos/${slug}/index.tsx
  - src/videos/${slug}/scenes/
  - public/${slug}/
  - out/${slug}/

src/Root.tsx に次の import と登録コンポーネントを追加してください:

import { ${pascal}Compositions } from "@videos/${slug}";

<${pascal}Compositions />
`);
