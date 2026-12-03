import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const SEMVER_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;
const REPO_URL = "https://github.com/mitchi-0719/remotion-ai-studio";

export function bumpVersion(current, bump) {
  const match = SEMVER_PATTERN.exec(String(current).trim());
  if (!match) {
    throw new Error(`現在のバージョン形式が不正です: ${current}`);
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);

  if (bump === "patch") return `${major}.${minor}.${patch + 1}`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  if (bump === "major") return `${major + 1}.0.0`;

  if (!SEMVER_PATTERN.test(String(bump))) {
    throw new Error(
      `バージョン指定が不正です (${bump})。patch | minor | major または x.y.z を指定してください。`,
    );
  }
  return String(bump);
}

export function parseReleaseArgs(argv) {
  let bump = null;
  let dryRun = false;
  let push = false;
  let skipCheck = false;

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--push") {
      push = true;
    } else if (arg === "--skip-check") {
      skipCheck = true;
    } else if (!arg.startsWith("-") && !bump) {
      bump = arg;
    } else {
      throw new Error(`不明な引数です: ${arg}`);
    }
  }

  return { bump, dryRun, push, skipCheck };
}

export function updateChangelogContent(
  content,
  newVersion,
  dateStr,
  repoUrl = REPO_URL,
) {
  const unreleasedHeading = "## [Unreleased]";
  const idx = content.indexOf(unreleasedHeading);
  if (idx === -1) {
    throw new Error("CHANGELOG.md に `## [Unreleased]` が見つかりません。");
  }

  const afterUnreleased = idx + unreleasedHeading.length;
  const nextSectionIdx = content.indexOf("\n## [", afterUnreleased);
  const unreleasedBody =
    nextSectionIdx === -1
      ? content.slice(afterUnreleased)
      : content.slice(afterUnreleased, nextSectionIdx);

  const bodyTrimmed = unreleasedBody.trim();
  const releaseSection = bodyTrimmed
    ? `## [${newVersion}] - ${dateStr}\n\n${bodyTrimmed}`
    : `## [${newVersion}] - ${dateStr}\n\n### Changed\n\n- メンテナンスリリース`;

  const rest = nextSectionIdx === -1 ? "" : content.slice(nextSectionIdx);
  let updated =
    content.slice(0, idx) +
    `${unreleasedHeading}\n\n` +
    releaseSection +
    (rest ? `\n\n${rest.replace(/^\n+/, "")}` : "\n");

  // 末尾の比較リンクを更新
  const prevComparePattern =
    /^\[Unreleased\]:\s*(.+)\/compare\/(v[^.\s]+\.[^.\s]+\.[^.\s]+)\.\.\.HEAD$/m;
  const compareMatch = prevComparePattern.exec(updated);
  if (compareMatch) {
    const prevTag = compareMatch[2];
    const newCompareLine = `[Unreleased]: ${repoUrl}/compare/v${newVersion}...HEAD`;
    const newReleaseLink = `[${newVersion}]: ${repoUrl}/compare/${prevTag}...v${newVersion}`;
    updated = updated.replace(
      prevComparePattern,
      `${newCompareLine}\n${newReleaseLink}`,
    );
  } else {
    const clean = updated.trimEnd();
    updated =
      clean +
      `\n\n[Unreleased]: ${repoUrl}/compare/v${newVersion}...HEAD\n` +
      `[${newVersion}]: ${repoUrl}/releases/tag/v${newVersion}\n`;
  }

  return updated;
}

function runOrThrow(cmd, args, options = {}) {
  const res = spawnSync(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...options,
  });
  if (res.status !== 0) {
    throw new Error(
      `コマンドが失敗しました: ${cmd} ${args.join(" ")} (exit ${res.status ?? 1})`,
    );
  }
}

function main() {
  let parsed;
  try {
    parsed = parseReleaseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`エラー: ${err.message}`);
    process.exit(1);
  }

  const { bump, dryRun, push, skipCheck } = parsed;
  if (!bump) {
    console.error(
      "使い方: pnpm release <patch|minor|major|x.y.z> [--dry-run] [--push] [--skip-check]",
    );
    process.exit(1);
  }

  const pkgPath = path.resolve("package.json");
  const changelogPath = path.resolve("CHANGELOG.md");
  const pkgRaw = fs.readFileSync(pkgPath, "utf8");
  const pkg = JSON.parse(pkgRaw);
  const newVersion = bumpVersion(pkg.version, bump);
  const tagName = `v${newVersion}`;
  const dateStr = new Date().toLocaleDateString("sv-SE");

  if (!dryRun) {
    const statusRes = spawnSync("git", ["status", "--porcelain"], {
      encoding: "utf8",
    });
    if (statusRes.status !== 0) {
      throw new Error("git status の確認に失敗しました。");
    }
    if (statusRes.stdout.trim()) {
      console.error(
        "エラー: 未コミットの変更があります。先にコミットまたは退避してから実行してください。",
      );
      process.exit(1);
    }
  }

  if (!skipCheck) {
    console.log("品質チェック (`pnpm check`) を実行します...");
    runOrThrow("pnpm", ["check"]);
  }

  const nextPkg = { ...pkg, version: newVersion };
  const nextPkgText = `${JSON.stringify(nextPkg, null, 2)}\n`;
  const changelogRaw = fs.existsSync(changelogPath)
    ? fs.readFileSync(changelogPath, "utf8")
    : "# リリースノート\n\n## [Unreleased]\n";
  const nextChangelog = updateChangelogContent(
    changelogRaw,
    newVersion,
    dateStr,
  );

  if (dryRun) {
    console.log(`[DRY-RUN] ${pkg.version} -> ${newVersion} (${tagName})`);
    console.log("[DRY-RUN] CHANGELOG.md 更新プレビュー:");
    console.log(nextChangelog.split("\n").slice(0, 20).join("\n"));
    return;
  }

  fs.writeFileSync(pkgPath, nextPkgText, "utf8");
  fs.writeFileSync(changelogPath, nextChangelog, "utf8");

  runOrThrow("git", ["add", "package.json", "CHANGELOG.md"]);
  runOrThrow("git", ["commit", "-m", `chore: release ${tagName}`]);
  runOrThrow("git", ["tag", "-a", tagName, "-m", `Release ${tagName}`]);

  console.log(`\nリリースコミットとタグ (${tagName}) を作成しました。`);

  if (push) {
    runOrThrow("git", ["push", "origin", "HEAD", "--follow-tags"]);
    console.log(
      `\nGitHub Releases でリリースノートを作成してください:\n  ${REPO_URL}/releases/new?tag=${tagName}`,
    );
  } else {
    console.log("\n次のコマンドでリモートへ反映できます:");
    console.log("  git push origin HEAD --follow-tags");
    console.log(
      `\nその後、GitHub Releases でリリースノートを作成してください:\n  ${REPO_URL}/releases/new?tag=${tagName}`,
    );
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
