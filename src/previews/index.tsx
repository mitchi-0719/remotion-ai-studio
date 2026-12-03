import { Folder } from "remotion";
import { TitleCardPreviewComposition } from "@shared/components/TitleCard";
import { OutroCardPreviewComposition } from "@shared/components/OutroCard";
import { BackgroundPreviewComposition } from "@shared/components/Background";
import { BadgePillPreviewComposition } from "@shared/components/BadgePill";
import { FeatureGridPreviewComposition } from "@shared/components/FeatureGrid";
import { StepIndicatorPreviewComposition } from "@shared/components/StepIndicator";
import { ProgressBarPreviewComposition } from "@shared/components/ProgressBar";
import { SubtitlePreviewComposition } from "@shared/components/Subtitle";
import { LowerThirdPreviewComposition } from "@shared/components/LowerThird";
import { SceneCaptionPreviewComposition } from "@shared/components/SceneCaption";
import { BrowserFramePreviewComposition } from "@shared/components/BrowserFrame";
import { DemoMediaSlotPreviewComposition } from "@shared/components/DemoMediaSlot";
import { ZoomCameraPreviewComposition } from "@shared/components/ZoomCamera";
import { NarrationCuePreviewComposition } from "@shared/components/NarrationCue";
import { SfxCuePreviewComposition } from "@shared/components/SfxCue";
import { BgmTrackPreviewComposition } from "@shared/components/BgmTrack";
import { MetricCardPreviewComposition } from "@shared/components/MetricCard";
import { QuoteCardPreviewComposition } from "@shared/components/QuoteCard";
import { ShortcutKeysPreviewComposition } from "@shared/components/ShortcutKeys";
import { CalloutCardPreviewComposition } from "@shared/components/CalloutCard";
import { ChecklistPreviewComposition } from "@shared/components/Checklist";
import { BeforeAfterPreviewComposition } from "@shared/components/BeforeAfter";
import {
  CardsPreviewComposition,
  StepsPreviewComposition,
  CaptionsPreviewComposition,
  DemoPreviewComposition,
} from "./combinations";

export const SharedPreviews = () => (
  <Folder name="SharedPreview">
    <TitleCardPreviewComposition />
    <CardsPreviewComposition />
    <StepsPreviewComposition />
    <CaptionsPreviewComposition />
    <DemoPreviewComposition />
    <OutroCardPreviewComposition />
    <BackgroundPreviewComposition />
    <BadgePillPreviewComposition />
    <FeatureGridPreviewComposition />
    <StepIndicatorPreviewComposition />
    <ProgressBarPreviewComposition />
    <SubtitlePreviewComposition />
    <LowerThirdPreviewComposition />
    <SceneCaptionPreviewComposition />
    <BrowserFramePreviewComposition />
    <DemoMediaSlotPreviewComposition />
    <ZoomCameraPreviewComposition />
    <NarrationCuePreviewComposition />
    <SfxCuePreviewComposition />
    <BgmTrackPreviewComposition />
    <MetricCardPreviewComposition />
    <QuoteCardPreviewComposition />
    <ShortcutKeysPreviewComposition />
    <CalloutCardPreviewComposition />
    <ChecklistPreviewComposition />
    <BeforeAfterPreviewComposition />
  </Folder>
);
