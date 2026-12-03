import { Composition, Series, useVideoConfig } from "remotion";
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import { VIDEO_PRESETS, sec } from "@shared/index";
import { Background } from "@shared/components/Background";
import {
  CardsPreview,
  cardsPreviewSchema,
} from "@shared/components/FeatureGrid";
import {
  StepsPreview,
  stepsPreviewSchema,
} from "@shared/components/StepIndicator";
import { DemoMediaSlot, MediaFallback } from "@shared/components/DemoMediaSlot";
import { Centered } from "@shared/components/previewSupport";
import {
  BrowserFrame,
  LowerThird,
  SceneCaption,
  Subtitle,
  ZoomCamera,
} from "@shared/index";

const captionsPreviewSchema = z.object({
  subtitle: zTextarea(),
  name: z.string(),
  role: z.string(),
  stepLabel: z.string(),
  caption: zTextarea(),
  accentColor: zColor(),
  surfaceColor: zColor(),
  textColor: zColor(),
});

function CaptionsPreview(props: z.infer<typeof captionsPreviewSchema>) {
  const { durationInFrames } = useVideoConfig();
  const segmentFrames = Math.floor(durationInFrames / 3);
  return (
    <Background>
      <Series>
        <Series.Sequence name="Subtitle" durationInFrames={segmentFrames}>
          <Subtitle text={props.subtitle} />
        </Series.Sequence>
        <Series.Sequence name="LowerThird" durationInFrames={segmentFrames}>
          <LowerThird
            name={props.name}
            role={props.role}
            accentColor={props.accentColor}
          />
        </Series.Sequence>
        <Series.Sequence
          name="SceneCaption"
          durationInFrames={durationInFrames - 2 * segmentFrames}
        >
          <SceneCaption
            stepLabel={props.stepLabel}
            caption={props.caption}
            brandColor={props.accentColor}
            surfaceColor={props.surfaceColor}
            textColor={props.textColor}
          />
        </Series.Sequence>
      </Series>
    </Background>
  );
}

const demoPreviewSchema = z.object({
  url: z.string(),
  videoFile: z.string().describe("public/ からの相対パス。空欄で代替表示"),
  zoomScale: z.number().min(1).max(4),
  focusX: z.number().min(0).max(100),
  focusY: z.number().min(0).max(100),
  showHighlight: z.boolean(),
});

function DemoPreview({
  url,
  videoFile,
  ...camera
}: z.infer<typeof demoPreviewSchema>) {
  return (
    <Background>
      <ZoomCamera {...camera}>
        <Centered>
          <BrowserFrame url={url} style={{ width: 1200, height: 680 }}>
            <DemoMediaSlot
              key={videoFile}
              videoFile={videoFile}
              fallback={<MediaFallback />}
            />
          </BrowserFrame>
        </Centered>
      </ZoomCamera>
    </Background>
  );
}

export const CardsPreviewComposition = () => (
  <Composition
    id="Cards"
    component={CardsPreview}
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
          description: "文言や配色をプレビューで確認",
        },
        {
          badge: "出力",
          title: "動画を書き出す",
          description: "仕上がりを MP4 で確認",
        },
      ],
      accentColor: "#2563eb",
    }}
  />
);

export const StepsPreviewComposition = () => (
  <Composition
    id="Steps"
    component={StepsPreview}
    schema={stepsPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      steps: ["素材を配置", "テロップを調整", "書き出し"],
      accentColor: "#2563eb",
    }}
  />
);

export const CaptionsPreviewComposition = () => (
  <Composition
    id="Captions"
    component={CaptionsPreview}
    schema={captionsPreviewSchema}
    durationInFrames={sec(9)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      subtitle: "プレビューを再生して、字幕の出入りを確認します。",
      name: "山田 花子",
      role: "動画編集担当",
      stepLabel: "STEP 01",
      caption: "Props パネルからテロップを編集できます。",
      accentColor: "#2563eb",
      surfaceColor: "#ffffff",
      textColor: "#0f172a",
    }}
  />
);

export const DemoPreviewComposition = () => (
  <Composition
    id="Demo"
    component={DemoPreview}
    schema={demoPreviewSchema}
    durationInFrames={sec(6)}
    {...VIDEO_PRESETS.landscape1080p}
    defaultProps={{
      url: "https://app.example.com",
      videoFile: "",
      zoomScale: 1.5,
      focusX: 50,
      focusY: 50,
      showHighlight: false,
    }}
  />
);
