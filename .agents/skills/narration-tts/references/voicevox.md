# VOICEVOX / VOICEVOX Nemo 活用ガイド

このリポジトリで `pnpm tts:voicevox` を使う際の、特徴・運用の考え方・クセへの対処法をまとめます。

## 1. このリポジトリでの使いどころ

- **商用利用・クレジット表記をシンプルにしたい案件**: VOICEVOX Nemo はキャラクター利用規約の制約が比較的緩く、SaaS 紹介やコーポレート動画で使いやすい。VOICEVOX 本体のキャラクター話者を使う場合は、各キャラクターの利用規約・クレジット表記要件を必ず確認する。
- **テンポ管理と聞き取りやすさ重視の案件**: 話速や間のばらつきが少なく、UI デモや手順解説など「尺にきっちり合わせて明瞭に聴かせる」動画で安定する。
- **軽量・高速にイテレーションしたいとき**: 全セリフの一括再生成が速く、台本修正の試行錯誤に向いている。

## 2. 接続と既定設定

- **自動検出順序**: `http://127.0.0.1:50121`（VOICEVOX Nemo）→ `http://127.0.0.1:50021`（VOICEVOX 本体）。
- **既定話者**: `10005`（VOICEVOX Nemo 女声1・ノーマル）。
- 話者一覧確認:
  ```bash
  pnpm tts:voicevox --list-speakers
  ```

## 3. VOICEVOX 特有のクセと対処法

### 3.1 OpenJTalk による漢字誤読・アクセント句分断

VOICEVOX 系は内部辞書（OpenJTalk）の都合で、以下のような現象が起きやすい。

- **漢字の誤読**: 例）`微調整` → `ホロチョ'オセエ`
- **助詞・補助動詞の分断**: 例）`組むのは` → `ク'ム/ノワ'`、`守ったまま` → `マモ'ッタ/ママ'`、`整理しますが` → `セ'エリ/シマ'_スガ`

**対処ルール**:

1. まず `--inspect` でエンジンが解釈した `rawKana`（AquesTalk 仮名）を確認する。
   ```bash
   pnpm tts:voicevox src/videos/<video-slug>/narration.json --inspect --only 05-polish
   ```
2. `text` にひらがなを混ぜる（例: `び調整`）と `ビ'/チョオセエ'` のようにアクセント句が切れて逆に不自然になるため、**`text` は漢字のまま残し、`engines.voicevox.kanaReplacements` で置換する**。

### 3.2 `intonationScale` を上げすぎない

- `intonationScale` はモーラごとのピッチ高低差を定数倍するパラメータのため、`1.5` 以上に上げると抑揚が過剰になり、かえって機械音声感が増しやすい。
- **推奨基準**: `1.15 〜 1.35`。
- 自然な抑揚は `intonationScale` の値だけでなく、以下を組み合わせて作る。
  - 長すぎる文を分け、セリフごとに `speedScale`（`±0.03`）や `pitchScale`（`±0.02`）に小さな差をつける
  - 読点（`、`）で息継ぎの間を作る
  - 細切れすぎるアクセント句（`/`）を `kanaReplacements` でつなぐ

## 4. `narration.json` での記述例

```json
{
  "engines": {
    "voicevox": {
      "speakerId": 10005,
      "defaults": {
        "speedScale": 1.03,
        "intonationScale": 1.24,
        "pauseLengthScale": 1.1
      }
    }
  },
  "lines": [
    {
      "name": "05-polish",
      "text": "そして、仕上げの微調整！盛り上がる流れはAIがくみ取ります。",
      "engines": {
        "voicevox": {
          "intonationScale": 1.25,
          "kanaReplacements": [
            { "from": "ホロチョ'オセエ", "to": "ビチョ'オセエ" },
            { "from": "ナガレ'ワ", "to": "ナガレワ'" }
          ]
        }
      }
    }
  ]
}
```
