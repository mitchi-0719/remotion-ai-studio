# AivisSpeech 活用ガイド

このリポジトリで `pnpm tts:aivis` を使う際の、特徴・運用の考え方・VOICEVOX との違いをまとめます。

## 1. このリポジトリでの使いどころ

- **人間に近い自然な抑揚・感情表現を出したい案件**: プロモーション動画の冒頭フックやストーリー重視の構成など、機械音声感をできるだけ消したい場面に向いている。
- **漢字の読み精度を活かしたいとき**: VOICEVOX では誤読されやすい複合語（例: `微調整`）も、AivisSpeech ではそのまま自然に読めるケースが多い。

## 2. 接続と既定設定

- **接続先**: `http://127.0.0.1:10101`
- **既定話者**: `1937616896`（にせ・ノーマル）
- **話者 ID 体系**: 9〜10 桁の大きな整数が使われる（例: `888753763` まお・おちつき）。必ず以下で確認する。
  ```bash
  pnpm tts:aivis --list-speakers
  ```

## 3. AivisSpeech 特有のパラメータと考え方

### 3.1 `pitchScale` は `0.0` 固定にする（音質劣化防止）

- VOICEVOX と異なり、AivisSpeech Engine では `pitchScale` を `0.0` から変更すると**音質が劣化する**仕様になっている。
- ピッチの微調整は共通部ではなく `engines.voicevox` のみに書き、AivisSpeech 実行時は `pitchScale: 0` で合成させる。

### 3.2 `intonationScale` の意味の違いと `tempoDynamicsScale`

- AivisSpeech の `intonationScale` は VOICEVOX の「全体の抑揚」ではなく、**選択した話者スタイルの感情表現の強弱**を制御する。`ノーマル` スタイルでは自動で適切な表現が選ばれるため無視される。
- 抑揚や話速の緩急を変えたい場合は、`tempoDynamicsScale`（基準値 `1.0`）または感情付きスタイル（`おちつき`・`せつなめ` 等）を使う。
  - 少し抑揚・タメを強めたい: `tempoDynamicsScale: 1.05 〜 1.15`
  - 落ち着いた均一なテンポにしたい: `tempoDynamicsScale: 0.90 〜 0.98`
- なお、`pauseLengthScale` は AivisSpeech Engine ではサポートされておらず無視されるため、間を空けたい場合は句読点（`、` / `。`）で調整する。

### 3.3 `--inspect` の見方とアクセント補正のコツ

- AivisSpeech の `/audio_query` は、`rawKana` に AquesTalk 仮名ではなく**元の日本語テキスト**を返す。
- 実際の読みやアクセント位置を確認したいときは、`--inspect` の出力に含まれる **`accentPhrases`**（`text` と `accent`）を見る。
- **長音を含む語のアクセント核位置**: たとえば `ソルバーが`（`ソ・ル・バ・ア・ガ`）で長音の 2 拍目 `ア`（`accent: 4`）に核を置くと「ソルバア」と強調され、1 つ前の `accent: 3` だと「ソ**ル**バ」のように聞こえやすい。頭高を避けて滑らかに上げたい場合は**平板型（モーラ数と同じ値、例: `accent: 5`）**を優先する。
- **長音語を句分割（`splitAt`）しない**: `リーダー` のような長音を含む語を途中で句分割すると、後半の母音が独立した語として扱われ「リイダ**ア**」と跳ねてしまう。1 句のまま `accent` で調整する。
- **BERT 推論による効き方の違い**: AivisSpeech は合成時に元のテキスト（`kana`）も参照してイントネーションを強く推論するため、`accentOverrides` を変えても VOICEVOX より変化がマイルドになることがある。確実にアクセントを変えたい場合は表記（例: 促音を入れる・漢字を変える等）と組み合わせて調整する。

## 4. 運用上の注意点

### 4.1 音声モデルごとのライセンス・クレジット確認

- AivisSpeech は導入している音声モデル（AIVMX ファイル）ごとに利用規約・商用可否・クレジット表記の有無が異なる。公開用動画に使う前に、選択した話者の配布元規約を確認する。

### 4.2 VOICEVOX から切り替えたときの尺ズレ

- 同じ台本・同じ `speedScale` でも、間の取り方の違いによって **1 セリフあたり 0.2〜0.5 秒ほど長さが変わる** ことがある（実測例: `01a-hook-intro` で VOICEVOX `3.691s` に対し AivisSpeech `4.013s`）。
- エンジンを切り替えた後は、出力ログの `framesAt30fps` を確認し、必要に応じて `src/Root.tsx` の各シーン秒数（`*Sec`）やシーン内の固定タイミング定数を合わせる。

## 5. `narration.json` での記述例

```json
{
  "engines": {
    "aivis": {
      "speakerId": 1937616896,
      "defaults": {
        "speedScale": 1.03,
        "intonationScale": 1.05,
        "tempoDynamicsScale": 1.0,
        "pauseLengthScale": 1.1
      }
    }
  },
  "lines": [
    {
      "name": "01a-hook-intro",
      "text": "ライブの出演順づくり、実はめちゃくちゃ大変なんです。",
      "engines": {
        "aivis": {
          "tempoDynamicsScale": 1.08
        }
      }
    }
  ]
}
```
