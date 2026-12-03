import { execFileSync } from "node:child_process";
import { access, cp, mkdir, rm } from "node:fs/promises";
import catalog from "../../site/src/data/gallery.json" with { type: "json" };
import { audioFile } from "../../site/src/lib/media.mjs";

const dev = process.argv.includes("--dev");
const media = "build/gallery/media";
const entries = catalog.flatMap(({ entries }) => entries);
const visualFiles = entries
  .filter((entry) => !entry.audio)
  .flatMap(({ name, gif }) =>
    gif ? [`${name}.jpeg`, `${name}-loop.gif`] : [`${name}.jpeg`],
  );
const hasMedia = await Promise.all(
  visualFiles.map((file) =>
    access(`${media}/${file}`).then(
      () => true,
      () => false,
    ),
  ),
).then((files) => files.every(Boolean));
if ((!dev && !process.argv.includes("--reuse-gallery")) || !hasMedia) {
  execFileSync("pnpm", ["gallery:build"], { stdio: "inherit" });
}
await mkdir("build/docs-assets/gallery", { recursive: true });
await cp("site/public/favicon.ico", "build/docs-assets/favicon.ico");
await cp("site/public/favicon-32.png", "build/docs-assets/favicon-32.png");
await cp("docs/assets", "build/docs-assets/assets", { recursive: true });
const stagedMedia = "build/docs-assets/gallery/media";
await rm(stagedMedia, { recursive: true, force: true });
await mkdir(stagedMedia, { recursive: true });
for (const file of visualFiles)
  await cp(`${media}/${file}`, `${stagedMedia}/${file}`);
for (const entry of entries) {
  for (const [index, sample] of (entry.audio ?? []).entries()) {
    await cp(
      `public/${sample.path}`,
      `build/docs-assets/gallery/media/${audioFile(entry, index)}`,
    );
  }
}

execFileSync("pnpm", ["exec", "astro", "build", "--root", "site"], {
  stdio: "inherit",
  env: {
    ...process.env,
    REMOTION_DOCS_LOCAL: dev ? "1" : "0",
    ASTRO_TELEMETRY_DISABLED: "1",
  },
});

if (dev) {
  execFileSync(
    "pnpm",
    [
      "exec",
      "sirv",
      "build/docs-local",
      "--dev",
      "--host",
      "127.0.0.1",
      "--port",
      "4174",
    ],
    { stdio: "inherit" },
  );
}
