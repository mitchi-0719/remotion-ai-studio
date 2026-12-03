export const catalog = [
  {
    id: "layout",
    title: "背景・カード",
    entries: [
      {
        name: "Background",
        frame: 0,
        description:
          "画面全体にグラデーションを敷きます。色と点グリッドの有無を調整できます。",
      },
      {
        name: "TitleCard",
        frame: 30,
        description:
          "動画の冒頭や章の切り替えに。タイトル、バッジ、サブコピーを順に表示します。",
      },
      {
        name: "BadgePill",
        frame: 0,
        description:
          "カテゴリや状態を示す丸いラベル。文字、配色、ドットを変更できます。",
      },
      {
        name: "FeatureGrid",
        frame: 45,
        video: true,
        description:
          "機能紹介や比較を2〜4列のカードに。時間差で登場し、指定したカードを強調できます。",
      },
      {
        name: "OutroCard",
        frame: 45,
        description:
          "動画の最後に、サービス名、締めのコピー、CTA、URLを表示します。",
      },
    ],
  },
  {
    id: "guidance",
    title: "手順・テロップ",
    entries: [
      {
        name: "StepIndicator",
        frame: 80,
        video: true,
        description: "矢印でつないだ手順の現在地を色で表示します。",
      },
      {
        name: "ProgressBar",
        frame: 75,
        video: true,
        description:
          "再生に合わせて横棒が伸びます。配置や太さ、色を調整できます。",
      },
      {
        name: "Subtitle",
        frame: 35,
        video: true,
        description:
          "中央下に字幕を表示します。表示区間の前後でフェードします。",
      },
      {
        name: "LowerThird",
        frame: 30,
        description: "左下の帯に話者名や肩書きを表示します。",
      },
      {
        name: "SceneCaption",
        frame: 40,
        description:
          "ステップバッジと操作の説明を、画面下部のカードにまとめます。",
      },
    ],
  },
  {
    id: "demo",
    title: "操作デモ",
    entries: [
      {
        name: "BrowserFrame",
        frame: 30,
        description: "録画や画面の見本を、URLバー付きのブラウザ枠に収めます。",
      },
      {
        name: "DemoMediaSlot",
        frame: 30,
        description:
          "録画した動画を再生する領域。見本では素材が未設定のときの代替画面を表示しています。",
      },
      {
        name: "ZoomCamera",
        frame: 90,
        video: true,
        description:
          "操作する箇所を拡大します。焦点や倍率、ハイライト枠を指定できます。",
      },
    ],
  },
  {
    id: "audio",
    title: "音声",
    entries: [
      {
        name: "NarrationCue",
        description: "指定した時点から台詞を再生します。",
        audio: [
          {
            path: "studio-intro/narration/voicevox/01-hero.mp3",
            label: "VOICEVOX Nemo（女声1）",
          },
        ],
        transcript:
          "エーアイと作る、プロダクト紹介動画。コードで土台を組み、プレビュー画面で直感的に仕上げます。",
      },
      {
        name: "SfxCue",
        description: "クリックや場面の切り替えに、短い効果音を1回鳴らします。",
        audio: [{ path: "common/audio/sfx-pop.mp3", label: "ポップ音" }],
      },
      {
        name: "BgmTrack",
        description:
          "背景に音楽を流します。ループや冒頭・末尾のフェードを調整できます。",
        audio: [
          { path: "common/audio/bgm-studio-pulse.mp3", label: "Studio Pulse" },
        ],
      },
    ],
  },
];
