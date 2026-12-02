import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/**
 * 現在のリポジトリまたは指定パスから Playwright (chromium) を探索して読み込む
 */
export function loadPlaywright(extraPaths = []) {
  const searchPaths = [process.cwd(), ...extraPaths].map((p) =>
    path.resolve(p),
  );

  for (const pkg of ["playwright", "@playwright/test"]) {
    try {
      const resolved = require.resolve(pkg, { paths: searchPaths });
      return require(resolved);
    } catch {
      // Try next candidate
    }
  }

  throw new Error(
    `Playwright が見つかりませんでした。検索パス: ${searchPaths.join(", ")}\n` +
      "`pnpm install` と `pnpm exec playwright install chromium` を実行するか、playwrightPaths に対象アプリのパスを指定してください。",
  );
}

/**
 * 録画中に操作位置を分かりやすく表示する擬似カーソルリング注入スクリプトを返す
 */
export function createCursorInitScript() {
  return (cursorColor = "#256bc7") => {
    const g = globalThis;
    const installCursor = () => {
      if (g.document.getElementById("demo-cursor-ring")) return;
      const el = g.document.createElement("div");
      el.id = "demo-cursor-ring";
      Object.assign(el.style, {
        position: "fixed",
        left: "-100px",
        top: "-100px",
        width: "26px",
        height: "26px",
        borderRadius: "9999px",
        border: `2.5px solid ${cursorColor}`,
        backgroundColor: `${cursorColor}2e`,
        boxShadow: `0 4px 14px ${cursorColor}55`,
        transform: "translate(-50%, -50%) scale(1)",
        transition: "transform 110ms ease-out",
        pointerEvents: "none",
        zIndex: "2147483647",
      });
      g.document.documentElement.appendChild(el);

      g.window.addEventListener(
        "mousemove",
        (e) => {
          el.style.left = `${e.clientX}px`;
          el.style.top = `${e.clientY}px`;
        },
        { passive: true },
      );
      g.window.addEventListener(
        "mousedown",
        () => {
          el.style.transform = "translate(-50%, -50%) scale(0.75)";
          el.style.backgroundColor = `${cursorColor}60`;
        },
        { passive: true },
      );
      g.window.addEventListener(
        "mouseup",
        () => {
          el.style.transform = "translate(-50%, -50%) scale(1)";
          el.style.backgroundColor = `${cursorColor}2e`;
        },
        { passive: true },
      );
    };

    if (g.document.readyState === "loading") {
      g.window.addEventListener("DOMContentLoaded", installCursor);
    } else {
      installCursor();
    }
  };
}

/**
 * 要素へカーソルを滑らかに移動してクリックする
 */
export async function moveAndClick(
  page,
  locator,
  { steps = 20, pauseBefore = 180 } = {},
) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("対象要素の boundingBox を取得できませんでした。");

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y, { steps });
  await page.waitForTimeout(pauseBefore);
  await page.mouse.down();
  await page.waitForTimeout(80);
  await page.mouse.up();
}

/**
 * 要素をクリックして人間らしい速度でタイピングする
 */
export async function typeNaturally(
  page,
  locator,
  text,
  { delay = 42, pauseAfter = 200 } = {},
) {
  await moveAndClick(page, locator);
  await locator.pressSequentially(text, { delay });
  if (pauseAfter > 0) {
    await page.waitForTimeout(pauseAfter);
  }
}

/**
 * 要素をドラッグ＆ドロップで滑らかに移動する
 */
export async function dragSmoothly(
  page,
  fromLocator,
  toLocator,
  { steps = 20 } = {},
) {
  await fromLocator.waitFor({ state: "visible", timeout: 15000 });
  await toLocator.waitFor({ state: "visible", timeout: 15000 });
  await fromLocator.scrollIntoViewIfNeeded();

  const fromBox = await fromLocator.boundingBox();
  const toBox = await toLocator.boundingBox();
  if (!fromBox || !toBox) {
    throw new Error("ドラッグ対象要素の boundingBox を取得できませんでした。");
  }

  await page.mouse.move(
    fromBox.x + fromBox.width / 2,
    fromBox.y + fromBox.height / 2,
    { steps },
  );
  await page.mouse.down();
  await page.waitForTimeout(120);
  await page.mouse.move(toBox.x + toBox.width / 2, toBox.y + toBox.height / 2, {
    steps,
  });
  await page.waitForTimeout(120);
  await page.mouse.up();
}

const SLUG_PATTERN = /^[a-z]+(?:-[a-z]+)*$/;
const PAD_COLOR_PATTERN =
  /^(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|[a-zA-Z]+)$/;

export function validateSlug(slug) {
  if (!slug || typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
    throw new Error(
      `config.slug は英小文字とハイフンのみで指定してください (${slug ?? ""})。`,
    );
  }
  return slug;
}

export function validateClipName(name) {
  if (
    !name ||
    typeof name !== "string" ||
    name.includes("..") ||
    name.includes("/") ||
    name.includes("\\") ||
    path.basename(name) !== name
  ) {
    throw new Error(
      `clip.name に不正なパスが含まれています (${name ?? ""})。ファイル名のみ指定してください。`,
    );
  }
  return name;
}

export function validatePadColor(padColor) {
  if (typeof padColor !== "string" || !PAD_COLOR_PATTERN.test(padColor)) {
    throw new Error(
      `padColor の形式が不正です (${padColor})。16進カラーコードまたは色名を指定してください。`,
    );
  }
  return padColor;
}

/**
 * Playwright 録画 WebM を Remotion 向け 1920x1080 / 30fps / H.264 MP4 へ変換する
 */
export function convertWebmToMp4({
  inputPath,
  outputPath,
  trimStartSec = 0,
  durationSec,
  padColor = "#ffffff",
  holdEndSec = 0,
}) {
  validatePadColor(padColor);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const filters = [
    "fps=30",
    "scale=1920:1080:force_original_aspect_ratio=decrease",
    `pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=${padColor}`,
  ];
  if (holdEndSec > 0) {
    filters.push(`tpad=stop_mode=clone:stop_duration=${holdEndSec}`);
  }

  const args = ["-y"];
  if (trimStartSec > 0) {
    args.push("-ss", trimStartSec.toFixed(3));
  }
  args.push("-i", inputPath);
  if (durationSec && durationSec > 0) {
    args.push("-t", durationSec.toFixed(3));
  }
  args.push(
    "-vf",
    filters.join(","),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "18",
    "-preset",
    "slow",
    "-movflags",
    "+faststart",
    "-an",
    outputPath,
  );

  const res = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`ffmpeg 変換に失敗しました:\n${res.stderr}`);
  }
}

/**
 * ffprobe で動画メタデータを検証する
 */
export function probeVideo(mp4Path) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,r_frame_rate,duration",
      "-of",
      "json",
      mp4Path,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe 実行に失敗しました:\n${res.stderr}`);
  }
  const parsed = JSON.parse(res.stdout);
  const stream = parsed.streams?.[0] ?? {};
  return {
    width: stream.width,
    height: stream.height,
    fps: stream.r_frame_rate,
    duration: Number(stream.duration ?? 0),
  };
}

/**
 * 目視確認用の静止画フレームを切り出す
 */
export function extractCheckFrame(mp4Path, pngPath, atSec = 2.0) {
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  const res = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-ss",
      String(atSec),
      "-i",
      mp4Path,
      "-frames:v",
      "1",
      "-update",
      "1",
      pngPath,
    ],
    { encoding: "utf8" },
  );
  if (res.status !== 0) {
    throw new Error(`静止画切り出しに失敗しました:\n${res.stderr}`);
  }
}

const helpers = {
  moveAndClick,
  typeNaturally,
  dragSmoothly,
};

/**
 * シナリオ定義を受け取り、セットアップ→複数クリップ録画→MP4変換→検証→掃除を一括実行する
 */
export async function runDemoSuite(config) {
  const {
    slug,
    playwrightPaths = [],
    viewport = { width: 1440, height: 810 },
    padColor = "#ffffff",
    cursorColor = "#256bc7",
    extractFrames = false,
    setup,
    clips = [],
  } = config;

  validateSlug(slug);
  validatePadColor(padColor);

  const publicDir = path.resolve("public", slug);
  const tmpDir = path.resolve("out", slug, "tmp");
  const rawDir = path.join(tmpDir, "raw");
  fs.mkdirSync(publicDir, { recursive: true });
  fs.mkdirSync(rawDir, { recursive: true });

  const { chromium } = loadPlaywright(playwrightPaths);
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    const shared = setup ? ((await setup(browser, helpers)) ?? {}) : {};

    for (const clip of clips) {
      const ctx = await browser.newContext({
        viewport,
        recordVideo: { dir: rawDir, size: viewport },
        storageState: shared.storageState,
      });

      if (cursorColor) {
        await ctx.addInitScript(createCursorInitScript(), cursorColor);
      }

      const page = await ctx.newPage();
      const createdAt = Date.now();
      let startSec = 0;
      let endSec = null;

      const markStart = () => {
        startSec = Math.max(0, (Date.now() - createdAt) / 1000);
      };
      const markEnd = () => {
        endSec = (Date.now() - createdAt) / 1000;
      };

      await clip.run({
        page,
        context: ctx,
        shared,
        markStart,
        markEnd,
        helpers,
      });

      if (endSec === null) markEnd();

      const rawPath = await page.video()?.path();
      await ctx.close();

      if (!rawPath || !fs.existsSync(rawPath)) {
        throw new Error(`録画ファイルが生成されませんでした: ${clip.name}`);
      }

      const rawClipName = validateClipName(clip.name);
      const outputFile = rawClipName.endsWith(".mp4")
        ? rawClipName
        : `${rawClipName}.mp4`;
      const outputPath = path.join(publicDir, outputFile);

      convertWebmToMp4({
        inputPath: rawPath,
        outputPath,
        trimStartSec: startSec,
        durationSec: endSec > startSec ? endSec - startSec : undefined,
        padColor,
        holdEndSec: clip.holdEndSec ?? 0,
      });

      const meta = probeVideo(outputPath);
      const checkFramePath = extractFrames
        ? path.join(tmpDir, `check-${outputFile.replace(/\.mp4$/, "")}.png`)
        : null;

      if (checkFramePath) {
        const atSec = clip.checkFrameSec ?? Math.max(0.5, meta.duration * 0.55);
        extractCheckFrame(outputPath, checkFramePath, atSec);
      }

      const summary = {
        name: outputFile,
        outputPath: path.relative(process.cwd(), outputPath),
        ...meta,
        ...(checkFramePath
          ? { checkFrame: path.relative(process.cwd(), checkFramePath) }
          : {}),
      };
      results.push(summary);
      console.log(
        `[RECORDED] ${summary.outputPath} (${summary.width}x${summary.height}, ${summary.fps}fps, ${summary.duration.toFixed(2)}s)`,
      );
    }

    return results;
  } finally {
    await browser.close();
    fs.rmSync(rawDir, { recursive: true, force: true });
  }
}
