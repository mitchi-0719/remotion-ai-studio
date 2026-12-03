# 音声合成（TTS）セットアップガイド

このワークスペースは **VOICEVOX / VOICEVOX Nemo**・**AivisSpeech**・**ElevenLabs** の 3 つの音声合成エンジンに対応しています。  
共通の台本ファイル（`src/videos/<slug>/narration.json`）から各エンジン別のディレクトリへ音声を書き出し、同じ動画で聞き比べ・比較レンダリングができます。

---

## 設定済みのサービスでまとめて生成

```bash
pnpm tts src/videos/<slug>/narration.json
```

- VOICEVOX / Nemo と AivisSpeech は、台本に指定した接続先または既定のポートで実行中のエンジンを検出します。既定の接続先で起動していなければスキップします。台本で接続先を明示していて接続できない場合は失敗として表示します。
- ElevenLabs は環境変数または macOS キーチェーンの API キーと、対象行すべての `voiceId` がそろっている場合に実行します。不足があれば理由を表示してスキップします。API の認証エラーや音声合成エラーは失敗として表示します。
- 最後にサービス別の生成件数・出力先・スキップや失敗の理由が表示されます。スキップを除いてすべて成功した場合は終了コード `0`、失敗がある場合や生成成功が0サービスの場合は `1` です。

`--only 01-hero` で対象行を絞れます。`--out-dir out/<slug>/tmp/tts` を指定した場合も、音源は指定先のエンジン別サブディレクトリに分けて保存します。

## 1. エンジン比較

| エンジン            | 動作環境                          | 接続先 / 認証                                                        | 特徴・向いている用途                                          | 料金・商用利用の目安                                                 |
| ------------------- | --------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| **VOICEVOX / Nemo** | ローカル常駐アプリ                | `http://127.0.0.1:50121`（Nemo）<br>`http://127.0.0.1:50021`（本体） | テンポ重視・解説動画・読み仮名／アクセントの細かい補正が可能  | 無料（利用規約・クレジット表記は話者ごとに要確認）                   |
| **AivisSpeech**     | ローカル常駐アプリ                | `http://127.0.0.1:10101`                                             | 自然な抑揚・感情表現・ストーリー訴求に強い                    | 無料（導入した音声モデル AIVMX ごとに規約確認）                      |
| **ElevenLabs**      | クラウド API（`@elevenlabs/cli`） | API キー（macOS キーチェーン / 環境変数）                            | 多言語・高品質なナレーション、効果音（SFX）・BGM 生成にも対応 | Free プランは月 10,000 クレジット（非商用のみ）／商用は Starter 以上 |

---

## 2. 共通の事前準備

1. **Node.js / pnpm** と依存パッケージをインストールする：
   ```bash
   pnpm install
   ```
2. **ffmpeg / ffprobe** をインストールする（WAV → MP3 変換と実測秒数の計測に使用）：
   ```bash
   # macOS (Homebrew)
   brew install ffmpeg
   ```

---

## 3. VOICEVOX / VOICEVOX Nemo のセットアップ

1. [VOICEVOX 公式サイト](https://voicevox.hiroshiba.jp/)（商用表記を簡潔にしたい場合は [VOICEVOX Nemo](https://voicevox.hiroshiba.jp/nemo/)）をインストールします。
2. VOICEVOX / VOICEVOX Nemo アプリを起動しておきます（バックグラウンドでローカル API サーバーが立ち上がります）。
   - `pnpm tts:voicevox` は **`50121`（Nemo）→ `50021`（本体）** の順で自動検出します。
3. 疎通・話者 ID の確認：
   ```bash
   pnpm tts:voicevox --list-speakers
   ```
4. ナレーション音声を一括生成：
   ```bash
   pnpm tts:voicevox src/videos/<slug>/narration.json
   ```
   - 出力先: `public/<slug>/narration/voicevox/*.mp3`

---

## 4. AivisSpeech のセットアップ

1. [AivisSpeech 公式サイト](https://aivis-project.com/) からアプリをインストールします。
2. アプリを起動し、使いたい音声モデル（`.aivmx`）を追加しておきます（ローカル API は `http://127.0.0.1:10101` で待ち受けます）。
3. 疎通・話者 ID の確認：
   ```bash
   pnpm tts:aivis --list-speakers
   ```
4. ナレーション音声を一括生成：
   ```bash
   pnpm tts:aivis src/videos/<slug>/narration.json
   ```
   - 出力先: `public/<slug>/narration/aivis/*.mp3`

---

## 5. ElevenLabs のセットアップ

このリポジトリでは `.env` に平文の API キーを置かず、**macOS 標準キーチェーン**（または環境変数 `ELEVENLABS_API_KEY`）経由で公式 `@elevenlabs/cli` を実行します。

### 5.1 API キーの発行と推奨権限

1. [ElevenLabs](https://elevenlabs.io/) にログインし、左メニューの **ElevenAPI → APIキー** から新しい API キーを作成します。
2. 権限（エンドポイント制限）は以下を推奨します：
   - **必須**:
     - テキスト読み上げ：**アクセス**
     - サウンドエフェクト：**アクセス**
     - ボイス：**既読（Read）**
     - ユーザー：**アクセス**
   - **必要に応じて ON**:
     - 音楽生成 / モデル / スピーチtoテキスト / オーディオ分離 / スピーチtoスピーチ / 吹き替え / 発音辞書 / 履歴

### 5.2 API キーの登録

#### macOS（推奨・`.env` 不要）

以下のコマンドを実行し、パスワード入力プロンプトへ API キーを貼り付けて Enter（確認のためもう一度貼り付けて Enter）します。画面にもシェル履歴にも残りません。

```bash
pnpm elevenlabs:key:set
```

- キーを削除したいとき: `pnpm elevenlabs:key:clear`
- 他ツール用にクリップボードへ取り出したいとき:
  ```bash
  security find-generic-password -a "$USER" -s "remotion-ai-studio.elevenlabs.api-key" -w | pbcopy
  ```

#### Linux / Windows / CI 環境

環境変数 `ELEVENLABS_API_KEY` を設定してください（環境変数が設定されている場合はキーチェーンより優先されます。Linux / Windows で `pnpm elevenlabs:key:set` を実行すると設定コマンドの案内が表示されます）。

```bash
export ELEVENLABS_API_KEY="sk_..."
```

### 5.3 疎通確認と音声生成

```bash
# アカウント・クレジット残高を確認（クレジット消費なし）
pnpm elevenlabs user get

# 利用可能な Voice 一覧と voice_id を確認（クレジット消費なし）
pnpm tts:elevenlabs --list-speakers

# まず 1 行だけ試作して声質・読み方を確認（クレジット節約）
pnpm tts:elevenlabs src/videos/<slug>/narration.json \
  --only 01-hook \
  --voice <VOICE_ID> \
  --out-dir out/<slug>/tmp/el-test

# 本番用ディレクトリへ一括生成
pnpm tts:elevenlabs src/videos/<slug>/narration.json
```

- 出力先: `public/<slug>/narration/elevenlabs/*.mp3`
- 効果音（SFX）などの単発生成は `pnpm elevenlabs --help` から公式 CLI の全機能を利用できます。

> **Free プランの注意点**
>
> - Free プラン（月 10,000 クレジット）の API では **デフォルトのプリメイド音声（`premade`）** と **効果音（SFX）** が利用できます。ボイスライブラリ（コミュニティ共有ボイス）の API 利用は Starter 以上の有料プランが必要です。
> - Free プランで生成した音声・効果音は **非商用のみ**（商用動画の本番利用は Starter 以上が必要）です。

### 5.4 API を使わず Web アプリ（ElevenCreative）で生成して手動配置する方法

API キーを設定しない場合や、**Free プランのまま Web 上の日本語ネイティブ音声（ボイスライブラリ）を使いたい場合**は、Web アプリで音声を作ってリポジトリへ手動配置できます。

1. ブラウザで ElevenLabs の **ElevenCreative → テキスト読み上げ** を開き、日本語話者を選んで各シーンのセリフを生成・MP3 ダウンロードする。
2. ダウンロードした MP3 を `narration.json` の `lines[].name` に合わせたファイル名で以下に配置する：
   ```text
   public/<slug>/narration/elevenlabs/
   ├── 01-hero.mp3
   ├── 02-studio.mp3
   └── ...
   ```
3. Remotion Studio で再生し、音声の長さに合わせてシーン尺や再生タイミングを調整します。

<!-- site:internal -->

AI エージェントに尺の調整を依頼する場合の例。

> 「`public/<slug>/narration/elevenlabs/` に手動で音声を置いたので、`ffprobe` で各ファイルの秒数を測って、シーン尺と再生タイミングを調整して。」

<!-- site:end -->

4. その後は API 生成時と同じく `pnpm render <CompositionId> --tts elevenlabs` でそのまま比較書き出しできます。

---

## 6. 3 サービスの聞き比べ・比較動画の書き出し

各エンジンで生成した音声は `public/<slug>/narration/<service>/` に自動分離されるため、上書きせずに比較できます。

1. **Remotion Studio 上で聞き比べる**:
   - `pnpm dev` を起動し、Props パネルの **`narrationEngine`**（`voicevox` / `aivis` / `elevenlabs`）を切り替えます。
2. **サービス別の比較 MP4 を書き出す**:
   ```bash
   # 試作書き出し -> out/<slug>/tmp/<CompositionId>_<service>-YYYYMMDD-HHMMSS.mp4
   pnpm render:draft <CompositionId> --tts voicevox
   pnpm render:draft <CompositionId> --tts aivis
   pnpm render:draft <CompositionId> --tts elevenlabs

   # 本番書き出し -> out/<slug>/<CompositionId>_<service>.mp4
   pnpm render <CompositionId> --tts voicevox
   pnpm render <CompositionId> --tts aivis
   pnpm render <CompositionId> --tts elevenlabs
   ```
