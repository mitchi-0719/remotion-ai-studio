import { spawn } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { catalog } from "./catalog.mjs";

const github = "https://github.com/mitchi-0719/remotion-ai-studio";
const issue = `${github}/issues/new?template=feature_request.yml&title=%5BFeat%5D%3A%20%5B%E5%85%B1%E9%80%9A%E3%82%B3%E3%83%B3%E3%83%9D%E3%83%BC%E3%83%8D%E3%83%B3%E3%83%88%5D%20`;
const docs = `${github}/blob/main/docs/shared-components.md`;

const htmlEntities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escape = (value) =>
  value.replace(/[&<>"']/g, (character) => htmlEntities[character]);

function audioFile(entry, index) {
  return `${entry.name}-${index + 1}.mp3`;
}

function mediaMarkup(entry) {
  const name = escape(entry.name);
  if (entry.audio) {
    return entry.audio
      .map(
        ({ label }, index) => `
      <div class="sample">
        <p id="${name}-audio-${index}">${escape(label)}</p>
        <audio controls loading="lazy" preload="none" aria-labelledby="${name}-audio-${index}" src="media/${audioFile(entry, index)}"></audio>
      </div>`,
      )
      .join("");
  }
  if (entry.video) {
    return `<video controls playsinline loading="lazy" preload="none" width="640" height="360"
      aria-label="${name} の動き" poster="media/${name}.jpeg" src="media/${name}.mp4"></video>`;
  }
  return `<img ${name === "Background" ? "" : 'loading="lazy"'} src="media/${name}.jpeg" width="640" height="360" alt="">`;
}

function pageMarkup() {
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>共通コンポーネントギャラリー | Remotion AI Studio</title>
  <link rel="stylesheet" href="gallery.css">
</head>
<body>
  <header>
    <a class="project" href="${github}">Remotion AI Studio</a>
    <h1>共通コンポーネントギャラリー</h1>
    <p>動画に使える背景、テロップ、操作デモ、音声を見比べられます。</p>
    <div class="actions">
      <a class="primary" href="${escape(issue)}">コンポーネントを提案する</a>
      <a href="${docs}">Props と Studio での試し方</a>
    </div>
  </header>
  <nav aria-label="カテゴリ">
    <ul>${catalog.map((group) => `<li><a href="#${group.id}">${escape(group.title)}</a></li>`).join("")}</ul>
  </nav>
  <main>
    ${catalog
      .map(
        (group) => `<section aria-labelledby="${group.id}">
      <h2 id="${group.id}">${escape(group.title)}</h2>
      <div class="grid">
      ${group.entries
        .map(
          (entry) => `<article id="${escape(entry.name)}">
        ${mediaMarkup(entry)}
        <div class="card-body">
          <h3>${escape(entry.name)}</h3>
          <p>${escape(entry.description)}</p>
          ${entry.transcript ? `<details><summary>ナレーション原稿</summary><p>${escape(entry.transcript)}</p></details>` : ""}
          <a class="source" href="${github}/blob/main/src/shared/components/${escape(entry.name)}.tsx" aria-label="${escape(entry.name)} のコードを見る">コードを見る</a>
        </div>
      </article>`,
        )
        .join("")}
      </div>
    </section>`,
      )
      .join("")}
  </main>
  <footer>
    <a href="${escape(issue)}">コンポーネントを提案する</a>
    <a href="${github}/blob/main/.github/CONTRIBUTING.md">コントリビューションガイド</a>
  </footer>
</body>
</html>
`;
}

function remotion(...args) {
  return new Promise((resolve, reject) => {
    const child = spawn("pnpm", ["exec", "remotion", ...args], {
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Remotion ${args[0]} failed: ${signal ?? code}`));
    });
  });
}

await mkdir("build", { recursive: true });
const work = await mkdtemp(join("build", "gallery-"));
try {
  const bundle = join(work, "bundle");
  const site = join(work, "site");
  const media = join(site, "media");
  await mkdir(media, { recursive: true });
  await remotion("bundle", `--out-dir=${bundle}`, "--disable-git-source");
  for (const entry of catalog.flatMap((group) => group.entries)) {
    if (entry.audio) {
      for (const [index, asset] of entry.audio.entries()) {
        await copyFile(
          join("public", asset.path),
          join(media, audioFile(entry, index)),
        );
      }
      continue;
    }

    const id = `Shared${entry.name}`;
    await remotion(
      "still",
      bundle,
      id,
      join(media, `${entry.name}.jpeg`),
      `--frame=${entry.frame}`,
      "--scale=0.3333333333333333",
    );
    if (entry.video) {
      await remotion(
        "render",
        bundle,
        id,
        join(media, `${entry.name}.mp4`),
        "--scale=0.3333333333333333",
        "--muted",
        "--concurrency=2",
        "--is-production=false",
      );
    }
  }

  await copyFile(
    new URL("./gallery.css", import.meta.url),
    join(site, "gallery.css"),
  );
  await writeFile(join(site, "index.html"), pageMarkup());
  await rm("build/gallery", { recursive: true, force: true });
  await rename(site, "build/gallery");
  console.log("Gallery: build/gallery/index.html");
} finally {
  await rm(work, { recursive: true, force: true });
}
