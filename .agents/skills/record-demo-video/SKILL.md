---
name: record-demo-video
description: Remotion に組み込む Web アプリ操作デモ動画（public/<video-slug>/demo-*.mp4）を Playwright と ffmpeg で再現可能かつ高画質に撮影・変換する手順。
---

# 操作デモ動画素材の撮影スキル（共通ランナー利用）

Web アプリの操作デモ MP4（`public/<video-slug>/demo-*.mp4`）を撮影する際は、**毎回 Playwright・ffmpeg・擬似カーソル・ffprobe のボイラープレートを書き直さず、必ずリポジトリ共通のランナーを利用します**。

- 共通ライブラリ: `scripts/demo-recorder/lib.mjs`
- CLI ランナー: `pnpm record:demo <scenario.mjs> [--frames]`
- シナリオ雛形: `.agents/skills/record-demo-video/templates/scenario.template.mjs`

## 1. 共通ランナーが自動で担うこと（再実装禁止）

`runDemoSuite` / `pnpm record:demo` を使うと、以下がすべて自動処理されます。

1. `playwright` / `@playwright/test` の自動探索・起動（`playwrightPaths` 指定可）
2. 録画コンテキストへの擬似カーソルリング注入（`cursorColor`）
3. `markStart()` 〜 `markEnd()` のタイムスタンプ計測と冒頭待機時間の自動トリミング
4. `ffmpeg` による `1920x1080` / `30fps` / H.264（`libx264`, `yuv420p`, `-crf 18`, `-movflags +faststart`, `-an`）への正規化と `public/<slug>/<name>.mp4` 出力
5. `holdEndSec` 指定時の最終フレーム延長（`tpad=stop_mode=clone`）
6. `ffprobe` メタデータ検証・確認用 PNG フレーム切り出し（`--frames`）・一時 WebM 掃除

## 2. 最短ワークフロー（AI エージェント向け標準手順）

1. **テンプレートをベースにシナリオファイルを作成する**
   - `.agents/skills/record-demo-video/templates/scenario.template.mjs` を参考に、スクラッチディレクトリ等へアプリ固有のシナリオ（`slug`, `setup`, `clips`）だけを短く書く。
   - 利用できる共通操作ヘルパー（`helpers`）:
     - `helpers.moveAndClick(page, locator, { steps, pauseBefore })`
     - `helpers.typeNaturally(page, locator, text, { delay, pauseAfter })`
     - `helpers.dragSmoothly(page, fromLocator, toLocator, { steps })`
2. **コマンド 1 発で録画〜MP4 変換〜確認フレーム生成を実行する**
   ```bash
   pnpm record:demo /path/to/scenario.mjs --frames
   ```
3. **目視検証と Studio 確認**
   - `out/<slug>/tmp/check-*.png` を確認して表示崩れやエラーがないかチェックし、確認用 PNG を削除する。
   - `pnpm dev` を起動し、Remotion Studio 上で再生・Props パネルのズーム位置（`zoomScale`, `focusX`, `focusY`）を微調整する。

## 3. 高品質に撮るためのシナリオ記述ルール

1. **ログイン・初期データ準備は `setup()` に分離する**
   - `setup(browser)` で認証やテストデータ配置を行い、`storageState` を返すことで録画開始直後のログイン画面映り込みを防ぐ。
2. **`waitUntil: "networkidle"` は使わない**
   - Vite の HMR WebSocket や SSE 等が開いているとタイムアウトするため、`waitUntil: "domcontentloaded"` を使い、画面上の主要ボタン等の `waitFor({ state: "visible" })` で初期描画を待つ。
3. **ページ遷移・初期描画が終わってから `markStart()` を呼ぶ**
   - `await page.waitForTimeout(400)` の直後に `markStart()` を置き、最後に結果を見せる `1.2〜2.0 秒` のホールド後に `markEnd()` を呼ぶ。
4. **重い外部 API（AI / ソルバー等）は `page.route()` でモックする**
   - UI・認証・CRUD は実アプリのまま動かし、LLM や計算 API だけ `page.route()` でモックすると高速かつ安定する。
   - **楽観ロックの整合**: 実 `GET` レスポンスを `await route.fetch()` で傍受し、最新の `updatedAt` 等をモック応答の `expectedUpdatedAt` に引き継ぐ。
   - **再フェッチのケア**: `POST` 直後に一覧や履歴を `GET` で再取得する UI では、`GET` 側もモックして送信済み要素を合成して返す。
   - **自然な間**: ローディング表現を見せるためモックハンドラ内で `await page.waitForTimeout(600〜800)` を挟んでから `route.fulfill()` する。
