import React from "react";
import { Composition, Folder } from "remotion";
import { Background, TitleCard, VIDEO_PRESETS, sec } from "@shared/index";
import {
  StudioIntro,
  calculateStudioIntroMetadata,
} from "@videos/studio-intro";
import { StudioIntroSchema } from "@videos/studio-intro/schema";

const SharedTitlePreview: React.FC = () => (
  <Background>
    <TitleCard
      badge="COMPONENT PREVIEW"
      title="TitleCard プレビュー"
      subtitle="共通コンポーネント単体の見た目を確認できます"
    />
  </Background>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Demo">
        <Composition
          id="StudioIntro"
          component={StudioIntro}
          schema={StudioIntroSchema}
          calculateMetadata={calculateStudioIntroMetadata}
          {...VIDEO_PRESETS.landscape1080p}
          durationInFrames={sec(29.5)}
          defaultProps={{
            heroSec: 8.5,
            studioSec: 7.5,
            ttsSec: 10,
            outroSec: 3.5,
            enableAudio: true,
            bgmVolume: 0.12,
            sfxVolume: 0.38,
            narrationVolume: 0.95,
            narrationEngine: "voicevox",
            backgroundColor: "#f8fafc",
            surfaceColor: "#ffffff",
            textColor: "#0f172a",
            mutedTextColor: "#475569",
            brandColor: "#2563eb",
            accentColor: "#06b6d4",
            heroBadge: "AI-FIRST VIDEO WORKSPACE",
            heroTitle: "AI と作る、\nプロダクト紹介動画。",
            heroSubtitle:
              "AI がコードで土台を作り、プレビュー画面で直感的に仕上げるテンプレート",
            studioStepLabel: "STEP 01",
            studioCaption: "AI が土台を実装、人間は Studio で GUI 微調整。",
            ttsStepLabel: "STEP 02",
            ttsCaption:
              "VOICEVOX・AivisSpeech・ElevenLabs をサービス別出力で比較。",
            outroTitle: "Remotion Studio",
            outroCommand: "pnpm new:video my-product",
          }}
        />
      </Folder>

      <Folder name="SharedPreview">
        <Composition
          id="SharedTitleCard"
          component={SharedTitlePreview}
          durationInFrames={sec(3)}
          {...VIDEO_PRESETS.landscape1080p}
        />
      </Folder>
    </>
  );
};
