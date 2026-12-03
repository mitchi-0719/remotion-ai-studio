# 動画制作ワークフロー

このリポジトリは、**AI コーディングエージェント（Antigravity / Codex / Claude Code等）が動画の土台を作り、人間が Remotion Studio 上でテロップ・色・尺を微調整して仕上げる**前提で設計されています。

---

<!-- site:internal -->

## 1. 対応 AI エージェントと自動読み込み構成

リポジトリをクローンして開くだけで、主要 3 エージェントすべてに同じルールとスキルが自動で読み込まれます。

| エージェント    | ルールファイル              | スキル参照先                                                    |
| --------------- | --------------------------- | --------------------------------------------------------------- |
| **Antigravity** | `GEMINI.md`（`@AGENTS.md`） | `.agents/skills/`                                               |
| **Codex CLI**   | `AGENTS.md`                 | `.agents/skills/`                                               |
| **Claude Code** | `CLAUDE.md`（`@AGENTS.md`） | `.claude/skills/`（`../.agents/skills` へのシンボリックリンク） |

### 同梱スキル（`.agents/skills/`）と外部スキルの導入

本リポジトリには自作スキル 3 件を同梱しています：

- `promo-video-craft` — プロモ動画の構成設計・カード/ステップ図解の視認性・アニメーション原則
- `record-demo-video` — Playwright + ffmpeg による Web アプリ操作デモ録画手順
- `narration-tts` — VOICEVOX / AivisSpeech / ElevenLabs 共通台本・尺設計手順

以下の外部公式スキルはライセンス管理のため本リポジトリには直接同梱していません。AI エージェント利用時は `pnpm skills:install` で各自導入してください：

- **Remotion 公式スキル**: [remotion-dev/skills](https://github.com/remotion-dev/skills)（`remotion-best-practices`）
- **ElevenLabs 公式スキル**: [elevenlabs/skills](https://github.com/elevenlabs/skills)（`text-to-speech` / `sound-effects` / `music` 等・MIT License）

---

<!-- site:end -->

## 1 本の動画を作る流れ

### Step 1: 構成を相談して合意する

AI に動画の目的・ターゲット・尺・対象サービスのトーンを伝え、シーン構成（秒数・画面内容・テロップ案）を提案させます。

> **プロンプト例**
> 「〇〇という Web アプリの 60 秒プロモ動画を作りたい。まずシーン構成とテロップ案を提案して。ブランドカラーは `#256bc7`。」

### Step 2: 雛形を作成する

初めて使う場合は [配布用テンプレート](https://github.com/mitchi-0719/remotion-ai-studio-template) の **Use this template** から自分のリポジトリを作成します。

`slug` は**英小文字とハイフンのみ**（例: `my-product`）で作成します。

```bash
pnpm new:video my-product
```

生成された Folder と Composition は `src/videos/<slug>/index.tsx` にあります。コマンドが表示する import と登録コンポーネントを `src/Root.tsx` に追加します。Studio で保存できるよう、各 Composition の `defaultProps` はインラインで記述します。

### Step 3: 操作デモ動画を撮影する（Web アプリ紹介の場合）

Playwright の操作シナリオ（`.mjs`）を用意して高画質 MP4 を録画します。

```bash
pnpm record:demo <scenario.mjs> --frames
```

録画完了前でも、`DemoMediaSlot` を使えばモック UI のまま先行してアニメーションを組めます。

### Step 4: ナレーション音声・効果音を生成する

共通の `src/videos/<slug>/narration.json` を作成し、使いたいエンジンで音声を一括生成します（各エンジンの事前準備は [tts-setup.md](./tts-setup.md) を参照）。

```bash
# 設定済みのサービスをまとめて使う
pnpm tts src/videos/my-product/narration.json

# サービスを選ぶ場合
pnpm tts:voicevox src/videos/my-product/narration.json
pnpm tts:aivis src/videos/my-product/narration.json
pnpm tts:elevenlabs src/videos/my-product/narration.json
```

音声は `public/<slug>/narration/<service>/*.mp3` へサービス別に保存され、実測秒数と 30fps 換算フレーム数が表示されます。

### Step 5: Remotion Studio でプレビュー＆微調整

```bash
pnpm dev
```

- 画面右側の Props パネルから、テロップ文言・各シーンの秒数・配色・ズーム焦点・`narrationEngine` を GUI で調整できます。
- 調整が終わったら保存ボタン（💾）で `src/videos/<slug>/index.tsx` の `defaultProps` へ直接書き戻せます。

### Step 6: 試作・比較・本番書き出し

```bash
# 試作書き出し（Git 管理外の out/<slug>/tmp/ へ出力）
pnpm render:draft MyProduct --tts elevenlabs

# 3 サービスの音声比較動画を書き出す
pnpm render:draft MyProduct --tts voicevox
pnpm render:draft MyProduct --tts aivis
pnpm render:draft MyProduct --tts elevenlabs

# 本番書き出し（Git LFS 管理対象の out/<slug>/ へ出力）
pnpm render MyProduct --tts elevenlabs
```

---

<!-- site:internal -->

## 3. AI への便利なプロンプト例

- **新規動画の企画〜実装**:
  「`my-app` の紹介動画を 45 秒で作りたい。まずシーン構成とナレーション台本案を出して。」
- **操作デモの自動撮影**:
  「`http://localhost:3000` を操作して、ログイン→検索→結果表示までのデモ動画を撮影するシナリオを作って `public/my-app/demo-1.mp4` に出力して。」
- **ナレーションの再生成と尺調整**:
  「`src/videos/my-app/narration.json` を AivisSpeech と ElevenLabs の両方で生成して、実測秒数に合わせてシーン尺を調整して。」
- **効果音の追加**:
  「ElevenLabs で控えめな UI クリック音と通知音を生成して `public/my-app/sfx/` に配置し、シーンの切り替わりに `SfxCue` で入れて。」

<!-- site:end -->
