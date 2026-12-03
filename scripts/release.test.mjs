import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  bumpVersion,
  parseReleaseArgs,
  updateChangelogContent,
} from "./release.mjs";

describe("scripts/release.mjs", () => {
  it("bumps patch, minor, major, and explicit semver versions", () => {
    assert.equal(bumpVersion("1.0.0", "patch"), "1.0.1");
    assert.equal(bumpVersion("1.2.3", "minor"), "1.3.0");
    assert.equal(bumpVersion("1.2.3", "major"), "2.0.0");
    assert.equal(bumpVersion("1.0.0", "2.1.0"), "2.1.0");
    assert.throws(() => bumpVersion("1.0.0", "invalid"));
  });

  it("parses release CLI flags", () => {
    assert.deepEqual(parseReleaseArgs(["minor", "--dry-run", "--push"]), {
      bump: "minor",
      dryRun: true,
      push: true,
      skipCheck: false,
    });
    assert.throws(() => parseReleaseArgs(["patch", "--unknown"]));
  });

  it("promotes [Unreleased] section and updates compare links", () => {
    const sample = `# Changelog

## [Unreleased]

### Added

- 新機能

## [1.0.0] - 2026-12-02

### Added

- 初回リリース

[Unreleased]: https://github.com/example/repo/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/example/repo/releases/tag/v1.0.0
`;
    const updated = updateChangelogContent(
      sample,
      "1.1.0",
      "2026-12-10",
      "https://github.com/example/repo",
    );
    assert.match(updated, /## \[Unreleased\]\s+## \[1\.1\.0\] - 2026-12-10/);
    assert.match(updated, /- 新機能\n\n## \[1\.0\.0\]/);
    assert.match(
      updated,
      /\[Unreleased\]: https:\/\/github\.com\/example\/repo\/compare\/v1\.1\.0\.\.\.HEAD/,
    );
    assert.match(
      updated,
      /\[1\.1\.0\]: https:\/\/github\.com\/example\/repo\/compare\/v1\.0\.0\.\.\.v1\.1\.0/,
    );
  });
});
