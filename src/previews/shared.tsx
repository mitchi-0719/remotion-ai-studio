import { zColor, zTextarea } from "@remotion/zod-types";
import {
  AbsoluteFill,
  Series,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  Background,
  BadgePill,
  BrowserFrame,
  DemoMediaSlot,
  FeatureGrid,
  LowerThird,
  OutroCard,
  ProgressBar,
  SceneCaption,
  StepIndicator,
  Subtitle,
  TitleCard,
  ZoomCamera,
} from "@shared/index";
import type { PropsWithChildren } from "react";

function Centered({ children }: PropsWithChildren) {
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center", padding: 160 }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function TitlePreview(props: z.infer<typeof titlePreviewSchema>) {
  return (
    <Background>
      <TitleCard {...props} />
    </Background>
  );
}

export const titlePreviewSchema = z.object({
  badge: z.string(),
  title: zTextarea(),
  subtitle: zTextarea(),
});

export const cardsPreviewSchema = z.object({
  items: z
    .array(
      z.object({
        badge: z.string(),
        title: z.string(),
        description: zTextarea(),
      }),
    )
    .length(3),
  accentColor: zColor(),
});

export function CardsPreview({
  items,
  accentColor,
  showBadge = true,
}: z.infer<typeof cardsPreviewSchema> & { showBadge?: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const activeIndex = Math.floor((frame * items.length) / durationInFrames);
  return (
    <Background>
      <Centered>
        <FeatureGrid
          items={items}
          activeIndex={activeIndex}
          brandColor={accentColor}
        />
        {showBadge && (
          <div style={{ marginTop: 48 }}>
            <BadgePill
              label={items[activeIndex].badge}
              color={accentColor}
              showDot
            />
          </div>
        )}
      </Centered>
    </Background>
  );
}

export const stepsPreviewSchema = z.object({
  steps: z.array(z.string()).min(1).max(4),
  accentColor: zColor(),
});

export function StepsPreview({
  steps,
  accentColor,
  showProgress = true,
}: z.infer<typeof stepsPreviewSchema> & { showProgress?: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <Background>
      <Centered>
        <StepIndicator
          steps={steps}
          activeStepIndex={Math.floor(
            (frame * steps.length) / durationInFrames,
          )}
          brandColor={accentColor}
        />
      </Centered>
      {showProgress && <ProgressBar color={accentColor} />}
    </Background>
  );
}

export const captionsPreviewSchema = z.object({
  subtitle: zTextarea(),
  name: z.string(),
  role: z.string(),
  stepLabel: z.string(),
  caption: zTextarea(),
  accentColor: zColor(),
  surfaceColor: zColor(),
  textColor: zColor(),
});

export function CaptionsPreview(props: z.infer<typeof captionsPreviewSchema>) {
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

export const demoPreviewSchema = z.object({
  url: z.string(),
  videoFile: z.string().describe("public/ からの相対パス。空欄で代替表示"),
  zoomScale: z.number().min(1).max(4),
  focusX: z.number().min(0).max(100),
  focusY: z.number().min(0).max(100),
  showHighlight: z.boolean(),
});

export function DemoPreview({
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

function MediaFallback() {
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

export const outroPreviewSchema = z.object({
  title: z.string(),
  closingCopy: zTextarea(),
  ctaText: z.string(),
  url: z.string(),
  tags: z.array(z.string()),
  brandColor: zColor(),
});

export function OutroPreview(props: z.infer<typeof outroPreviewSchema>) {
  return (
    <Background>
      <OutroCard {...props} />
    </Background>
  );
}

export const backgroundPreviewSchema = z.object({
  from: zColor(),
  to: zColor(),
  showGrid: z.boolean(),
});

export const badgePreviewSchema = z.object({
  label: z.string(),
  color: zColor(),
  showDot: z.boolean(),
  fontSize: z.number().positive(),
});

export function BadgePreview(props: z.infer<typeof badgePreviewSchema>) {
  return (
    <Background>
      <Centered>
        <BadgePill {...props} />
      </Centered>
    </Background>
  );
}

export function FeatureGridPreview(props: z.infer<typeof cardsPreviewSchema>) {
  return <CardsPreview {...props} showBadge={false} />;
}

export function StepIndicatorPreview(
  props: z.infer<typeof stepsPreviewSchema>,
) {
  return <StepsPreview {...props} showProgress={false} />;
}

export const progressPreviewSchema = z.object({
  position: z.enum(["top", "bottom"]),
  color: zColor(),
  trackColor: zColor(),
  height: z.number().positive(),
  margin: z.number().nonnegative(),
});

export function ProgressPreview(props: z.infer<typeof progressPreviewSchema>) {
  return (
    <Background>
      <ProgressBar {...props} />
    </Background>
  );
}

export const subtitlePreviewSchema = z.object({
  text: zTextarea(),
  bottomOffset: z.number().nonnegative(),
});

export function SubtitlePreview(props: z.infer<typeof subtitlePreviewSchema>) {
  return (
    <Background>
      <Subtitle {...props} />
    </Background>
  );
}

export const lowerThirdPreviewSchema = z.object({
  name: z.string(),
  role: z.string(),
  accentColor: zColor(),
});

export function LowerThirdPreview(
  props: z.infer<typeof lowerThirdPreviewSchema>,
) {
  return (
    <Background>
      <LowerThird {...props} />
    </Background>
  );
}

export const sceneCaptionPreviewSchema = z.object({
  stepLabel: z.string(),
  caption: zTextarea(),
  brandColor: zColor(),
  surfaceColor: zColor(),
  textColor: zColor(),
});

export function SceneCaptionPreview(
  props: z.infer<typeof sceneCaptionPreviewSchema>,
) {
  return (
    <Background>
      <SceneCaption {...props} />
    </Background>
  );
}

export const browserPreviewSchema = z.object({
  url: z.string(),
  tiltX: z.number().min(-30).max(30),
  tiltY: z.number().min(-30).max(30),
});

export function BrowserPreview(props: z.infer<typeof browserPreviewSchema>) {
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

export const mediaPreviewSchema = z.object({
  videoFile: demoPreviewSchema.shape.videoFile,
  playbackRate: z.number().min(0.25).max(4),
  muted: z.boolean(),
  objectFit: z.enum(["contain", "cover", "fill"]),
});

export function MediaPreview(props: z.infer<typeof mediaPreviewSchema>) {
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

export const zoomPreviewSchema = demoPreviewSchema.pick({
  zoomScale: true,
  focusX: true,
  focusY: true,
  showHighlight: true,
});

export function ZoomPreview(props: z.infer<typeof zoomPreviewSchema>) {
  return (
    <Background>
      <ZoomCamera {...props} highlightWidth={410} highlightHeight={100}>
        <Centered>
          <BadgePill
            label="ズームの注目箇所"
            color="#93c5fd"
            fontSize={32}
            showDot
          />
        </Centered>
      </ZoomCamera>
    </Background>
  );
}
