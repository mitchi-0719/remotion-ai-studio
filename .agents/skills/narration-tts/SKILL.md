---
name: narration-tts
description: VOICEVOX / VOICEVOX Nemo・AivisSpeech・ElevenLabs に対応し、共通の narration.json と pnpm コマンド（pnpm tts:voicevox / pnpm tts:aivis / pnpm tts:elevenlabs）で Remotion 動画用ナレーション（public/<video-slug>/narration/*.mp3）を一括生成・尺設計する手順。
---

# ナレーション音声生成スキル（VOICEVOX / AivisSpeech / ElevenLabs 共通基盤）

Remotion 動画に日本語ナレーションを付ける際は、**エンジンごとにスクリプトや台本を分けず、共通の `narration.json` と共通 CLI ランナーを利用します**。

- 共通ライブラリ: `scripts/tts/lib.mjs`（ElevenLabs 連携: `scripts/elevenlabs/lib.mjs`）
- CLI ランナー: `scripts/tts/cli.mjs`
- コマンド（VOICEVOX / Nemo）: `pnpm tts:voicevox <script.json|script.mjs>`（互換エイリアス: `pnpm voicevox:gen`）
- コマンド（AivisSpeech）: `pnpm tts:aivis <script.json|script.mjs>`
- コマンド（ElevenLabs）: `pnpm tts:elevenlabs <script.json|script.mjs>`（公式 CLI は `pnpm elevenlabs`、詳細は `text-to-speech` / `sound-effects` スキルを参照）
- 台本雛形: `.agents/skills/narration-tts/templates/narration.template.json`

## 0. エンジン比較と使い分け（VOICEVOX / AivisSpeech / ElevenLabs）

| 観点                    | VOICEVOX / VOICEVOX Nemo               | AivisSpeech                                | ElevenLabs                                               |
| ----------------------- | -------------------------------------- | ------------------------------------------ | -------------------------------------------------------- |
| 向いている用途          | テンポ重視・解説動画・商用表記を簡潔に | 自然な抑揚・感情表現・ストーリー訴求       | 多言語・高品質ナレーション・SFX/BGM 生成                 |
| 接続先 / 認証           | `50121`（Nemo）→ `50021`（本体）       | `10101`                                    | クラウド API（`ELEVENLABS_API_KEY` / キーチェーン）      |
| 既定話者                | `10005`（女声1・ノーマル）             | `1937616896`（にせ・ノーマル）             | `voiceId`（`--list-speakers` で確認）                    |
| 話者 ID の特徴          | 1〜5 桁の整数                          | 9〜10 桁の整数                             | 英数字文字列（`voice_id`）                               |
| `intonationScale`目安   | `1.15 〜 1.35`（上げすぎ注意）         | `1.00 〜 1.15`（標準付近で十分自然）       | `voiceSettings`（`stability` / `similarity_boost`）      |
| 固有パラメータ          | —                                      | `tempoDynamicsScale`（話速の揺らぎ・緩急） | `modelId`（`eleven_v3` 等）, `languageCode`              |
| 誤読確認（`--inspect`） | `rawKana`（AquesTalk仮名）を確認       | `accentPhrases` を確認（`rawKana` は元文） | 非対応（`--only <name> --out-dir out/<slug>/tmp` で試聴） |
| 権利・規約確認          | Nemo は扱いやすい／本体キャラは要確認  | 導入した音声モデル（AIVMX）ごとに要確認    | Free プラン生成物は非商用限定／商用は Starter 以上       |

各エンジン固有のノウハウ・注意点はリファレンスを参照すること：

- VOICEVOX / VOICEVOX Nemo 詳細: `.agents/skills/narration-tts/references/voicevox.md`
- AivisSpeech 詳細: `.agents/skills/narration-tts/references/aivisspeech.md`

## 1. 最短ワークフロー（AI エージェント向け標準手順）

1. **使いたいエンジンの話者 ID を確認する（必要に応じて）**
   ```bash
   pnpm tts:voicevox --list-speakers
   pnpm tts:aivis --list-speakers
   ```
   - `tts:voicevox`: `http://127.0.0.1:50121`（VOICEVOX Nemo）→ `http://127.0.0.1:50021`（VOICEVOX）を自動検出。既定話者は `10005`（女声1）。
   - `tts:aivis`: `http://127.0.0.1:10101`（AivisSpeech）に接続。既定話者は `1937616896`（にせ・ノーマル）。
2. **共通の台本 JSON を作成する**
   - `.agents/skills/narration-tts/templates/narration.template.json` をベースに `src/videos/<video-slug>/narration.json` を作成する（後で人間がセリフ修正→再生成できる）。
3. **音声を一括生成し、実測秒数を確認する**
   ```bash
   # VOICEVOX / Nemo で生成
   pnpm tts:voicevox src/videos/<video-slug>/narration.json

   # AivisSpeech で生成（同じ JSON のままエンジンだけ切替）
   pnpm tts:aivis src/videos/<video-slug>/narration.json
   ```
   - `public/<video-slug>/narration/<engine>/*.mp3`（`voicevox` / `aivis` / `elevenlabs` ごとに自動分離）が生成され、各音声の `durationSec` / `framesAt30fps` / 推奨シーン尺が表示される。
   - 動画の書き出し比較は `pnpm render:draft <CompositionId> --tts <voicevox|aivis|elevenlabs>`（または `pnpm render`）で `<CompositionId>_<engine>.mp4` として出力できる。
   - 聞き比べたいときは `--out-dir` や `--only`、`--speaker` を使うと本番音声を上書きせずに試せる。
     ```bash
     pnpm tts:aivis src/videos/<video-slug>/narration.json --only 01a-hook-intro --out-dir out/<video-slug>/tmp/aivis-test
     pnpm tts:aivis src/videos/<video-slug>/narration.json --speaker 888753763 --only 01a-hook-intro --out-dir out/<video-slug>/tmp/mao
     ```
4. **実測秒数に合わせて Remotion のシーン尺と余白を組む**
   - `<NarrationCue>`（または `<Sequence from={...}><Audio src={staticFile(...)} volume={...} /></Sequence>`）で各シーンへ配置する。

## 2. 共通 `narration.json` の書き方と優先順位

1つの `narration.json` に、両エンジン共通のセリフ（`text`）・速度等と、エンジン別の話者ID・パラメータ（`engines.voicevox` / `engines.aivis`）を共存させられます。

```json
{
  "slug": "my-video",
  "outSubdir": "narration",
  "engines": {
    "voicevox": {
      "speakerId": 10005,
      "defaults": { "speedScale": 1.03, "intonationScale": 1.2 }
    },
    "aivis": {
      "speakerId": 1937616896,
      "defaults": {
        "speedScale": 1.03,
        "intonationScale": 1.05,
        "tempoDynamicsScale": 1.0
      }
    }
  },
  "defaults": {
    "speedScale": 1.03,
    "pauseLengthScale": 1.12,
    "prePhonemeLength": 0.06,
    "postPhonemeLength": 0.16
  },
  "lines": [
    {
      "name": "05-polish",
      "text": "そして、仕上げの微調整！",
      "engines": {
        "voicevox": {
          "kanaReplacements": [
            { "from": "ホロチョ'オセエ", "to": "ビチョ'オセエ" }
          ]
        }
      }
    }
  ]
}
```

- **パラメータ解決の優先順位**:
  `エンジン既定値` → `config.defaults` → `config.engines[engine].defaults` → `line 共通` → `line.engines[engine]`
- **安全ルール（話者ID・仮名補正の混線防止）**:
  - `engines.voicevox` に置いた `speakerId` や `kanaReplacements` は `tts:voicevox` 時のみ使われ、`tts:aivis` 時には影響しません（エンジン間で話者ID体系や辞書のクセが異なるため）。
  - AivisSpeech 固有の `tempoDynamicsScale`（話速の緩急の揺らぎ）等は、AivisSpeech 実行時のみ `query` に反映され、VOICEVOX 実行時は安全に無視されます。

## 3. そそくさ感を消して落ち着いたプロモ動画にするルール

1. **音声ファーストでシーン尺を決める（早口で詰め込まない）**
   - `speedScale` は **`1.00 〜 1.06`** を基準にし、`pauseLengthScale: 1.10 〜 1.20`、`postPhonemeLength: 0.15 〜 0.20` で句読点と語尾にしっかり間を持たせる。
   - **シーン尺の目安** = `前の間 (0.3〜0.5秒)` ＋ `ナレーション実測秒数` ＋ `視聴者が画面を噛みしめる余白 (0.8〜1.4秒)`。
   - 無理に `speedScale: 1.2` 以上で早口にするのではなく、台本を簡潔にするかシーン秒数を 0.5〜1.0 秒伸ばす。
2. **読み上げ精度を上げるテキスト表記**
   - 英字のサービス名や技術用語は不自然なアルファベット読みを避け、カタカナ表記にする（例: `MyApp` → `マイアプリ`、`CP-SAT` → `ソルバー`）。
   - 息継ぎしたい箇所に読点（`、`）や句点（`。`）を意識的に入れる。
3. **BGM・SE との音量バランス（推奨初期値）**
   - `narrationVolume`: `0.90 〜 1.00`
   - `sfxVolume`: `0.35 〜 0.45`
   - `bgmVolume`: `0.10 〜 0.14`（ナレーションを邪魔しない水準）
4. **末尾のブランドコール**
   - Outro では締めのコピーを読み上げた後、`0.3〜0.4秒` の間を空けて最後にサービス名（「マイアプリ。」等）を別クリップで単体再生すると記憶に残りやすい。
5. **同一シーン内で複数ナレーションを繋ぐときの間**
   - 1 つのシーン内に `01a`・`01b`・`01c` のように複数の音声を連続配置する場合、前のクリップが終わってから次のクリップが始まるまで **0.5〜1.0 秒（`15〜30f`）** の隙間を空ける。隙間が狭いと情報が一気に押し寄せて聞き取りにくくなる。
6. **感嘆符（`！`）の使いどころ**
   - 落ち着いて締めたい文末（例: 「〜数分へ。」）に `！` を付けると、特に AivisSpeech ではテンションが跳ねて元気に聞こえすぎる。信頼感・余韻を残したい締めは句点 `。` にし、必要に応じて `tempoDynamicsScale` を `0.90〜0.95` に抑える。

## 4. 読み・アクセントの補正（誤読・イントネーション崩れ対策）

誤読（例: VOICEVOX で `微調整` → `ホロチョ'オセエ`）が出たら、**`text` は漢字のまま残し、`engines.<engine>.kanaReplacements` で AquesTalk 仮名を補正する**。
ひらがな混ぜ（例: `び調整`）にすると `ビ'/チョオセエ'` のようにアクセント句が分断され、イントネーションが不自然になりやすい。

### 4.1 エンジンが読んだ仮名を確認する（`--inspect`）

音声ファイルを生成せずに、現在の `kana` とアクセント句の分割をまとめて確認できます。

```bash
pnpm tts:voicevox src/videos/<video-slug>/narration.json --inspect --only 05-polish
pnpm tts:aivis src/videos/<video-slug>/narration.json --inspect --only 05-polish
```

出力される `rawKana` / `appliedKana` を見て、誤っている部分を `from` に、直したい読みを `to` に書きます。
なお、VOICEVOX と AivisSpeech では漢字辞書が異なるため（例: AivisSpeech では `微調整` をそのまま `ビチョオセエ` と読める）、`kanaReplacements` は基本的に `engines.voicevox` または `engines.aivis` の配下に分けて書きます。

### 4.2 AquesTalk 仮名の基本記号

| 記号 | 意味                                                 |
| ---- | ---------------------------------------------------- |
| `'`  | アクセント核（直前のモーラまで高く、次で下がる）     |
| `/`  | アクセント句の区切り（句間は別のまとまりとして読む） |
| `_`  | 直後のモーラを無声化                                 |
| `、` | ポーズ                                               |
| `？` | 疑問文の語尾上げ（アクセント句末に付ける）           |

### 4.3 アクセント核位置の両エンジン共通オーバーライド（`accentOverrides`）

読み自体は合っていて**アクセント核の位置だけ変えたい**場合（例: `マイアプリ` を頭高 `accent: 1` にする、`ソルバーが` を平板型 `accent: 5` にする）は、トップレベルまたは各行に `accentOverrides` を指定します。

```json
"accentOverrides": [
  { "phrase": "マイアプリ", "accent": 1 },
  { "phrase": "ソルバーが", "accent": 5 }
]
```

- `phrase` には自然なカタカナ・ひらがな表記（例: `"マイアプリ"`, `"ソルバーが"`）を書けます。照合時に末尾の句読点（`.,!?、。！？`）除去と長音記号 `ー` の母音展開が自動で行われます。
- 内部では該当句の `accent` を書き換えた後、`POST /mora_data` でピッチ曲線を再計算するため、**VOICEVOX / AivisSpeech の両方に同じ設定が効きます**。
- **長音を含む語のアクセント注意点**:
  - 長音の 2 拍目（例: `ソルバーが` の `accent: 4`）に核を置くと「ソルバ**ア**」と長音末尾が不自然に強調され、1 つ前の拍（`accent: 3`）だと「ソ**ル**バ」寄りに聞こえやすい。頭高を避けて末尾へ滑らかに上げたい場合は **平板型（モーラ数と同じ値、例: `accent: 5`）** を優先する。
  - 長音を含む語（例: `リーダー`）を途中で句分割（`splitAt`）すると、後半の母音が独立語扱いされて「リイダ**ア**」と跳ねやすいため、長音語は分割せず 1 句のまま `accent` で調整する。

## 5. イントネーションを自然にする調整ポイント

1. **`intonationScale` を上げすぎない**
   - VOICEVOX / Nemo の目安は `1.15 〜 1.35`（`1.5` 以上は高低差が過剰になり機械的に聞こえやすい）。
   - AivisSpeech は標準の `1.00 〜 1.15` 程度で十分に自然な抑揚が付くことが多く、`tempoDynamicsScale`（`0.9 〜 1.2`）でテンポの揺らぎを調整できる。
2. **アクセント句の区切り・核を `kanaReplacements` / `accentOverrides` で話し言葉に整える**
   - 助詞や名詞が細かく切れすぎている箇所（例: `マモ'ッタ/ママ'` → `マモ'ッタママ`）をつなぐと滑らかになる。
3. **行ごとにわずかな緩急をつける（`pitchScale` は VOICEVOX のみ）**
   - `speedScale` は `±0.03` 程度の小さな差で十分。`pitchScale` の微調整（`±0.02`）は `engines.voicevox` のみで行い、AivisSpeech 側は音質劣化を防ぐため `0.0` 固定にする。
4. **話者・エンジンを切り替えて聞き比べる**
   - 同じ `narration.json` のまま `pnpm tts:voicevox` と `pnpm tts:aivis`（または `--speaker`）を切り替えて、動画のトーンに合う音声を選ぶ。
