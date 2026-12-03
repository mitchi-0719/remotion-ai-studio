import { spawn } from "node:child_process";
import { copyFile, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import catalog from "../../site/src/data/gallery.json" with { type: "json" };
import { audioFile } from "../../site/src/lib/media.mjs";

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

    const id = entry.name;
    await remotion(
      "still",
      bundle,
      id,
      join(media, `${entry.name}.jpeg`),
      `--frame=${entry.frame}`,
      "--scale=0.3333333333333333",
    );
    if (entry.gif) {
      await remotion(
        "render",
        bundle,
        id,
        join(media, `${entry.name}-loop.gif`),
        "--codec=gif",
        "--scale=0.25",
        "--every-nth-frame=3",
        "--muted",
        "--concurrency=2",
        "--is-production=false",
      );
    }
  }

  await rm("build/gallery", { recursive: true, force: true });
  await rename(site, "build/gallery");
  console.log("Gallery media: build/gallery/media");
} finally {
  await rm(work, { recursive: true, force: true });
}
