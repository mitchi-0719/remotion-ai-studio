import path from "node:path";
import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import tseslint from "typescript-eslint";

const noCrossVideoImportsRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow cross-imports between videos and imports from videos into shared",
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename;
    if (!filename || filename === "<input>") return {};

    const relPath = path.relative(process.cwd(), filename).replace(/\\/g, "/");

    const videoMatch = /^src\/videos\/([^/]+)(?:\/|$)/.exec(relPath);
    const isShared = /^src\/shared(?:\/|$)/.test(relPath);

    if (!videoMatch && !isShared) return {};

    const currentSlug = videoMatch ? videoMatch[1] : null;

    function checkSource(node, source) {
      if (typeof source !== "string") return;

      let targetSlug = null;

      if (source === "@videos" || source.startsWith("@videos/")) {
        targetSlug = source.slice("@videos/".length).split("/")[0] || null;
      } else if (source.startsWith(".")) {
        const resolved = path
          .relative(process.cwd(), path.resolve(path.dirname(filename), source))
          .replace(/\\/g, "/");
        const relMatch = /^src\/videos\/([^/]+)(?:\/|$)/.exec(resolved);
        if (relMatch) {
          targetSlug = relMatch[1];
        } else if (isShared && resolved === "src/videos") {
          context.report({
            node,
            message: "src/shared/ から src/videos/ への import は禁止です。",
          });
          return;
        }
      }

      if (!targetSlug) return;

      if (isShared) {
        context.report({
          node,
          message: "src/shared/ から src/videos/ への import は禁止です。",
        });
        return;
      }

      if (currentSlug && targetSlug !== currentSlug) {
        context.report({
          node,
          message: `動画間での相互 import は禁止です（@videos/${targetSlug}）。共通処理は src/shared/ へ移動してください。`,
        });
      }
    }

    return {
      ImportDeclaration(node) {
        checkSource(node.source, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) {
          checkSource(node.source, node.source.value);
        }
      },
      ExportAllDeclaration(node) {
        checkSource(node.source, node.source.value);
      },
      ImportExpression(node) {
        if (node.source?.type === "Literal") {
          checkSource(node.source, node.source.value);
        }
      },
      CallExpression(node) {
        if (
          node.callee?.type === "Identifier" &&
          node.callee.name === "require" &&
          node.arguments.length === 1 &&
          node.arguments[0]?.type === "Literal"
        ) {
          checkSource(node.arguments[0], node.arguments[0].value);
        }
      },
    };
  },
};

const localPlugin = {
  rules: {
    "no-cross-video-imports": noCrossVideoImportsRule,
  },
};

export default [
  {
    ignores: [
      "**/.astro/**",
      "node_modules/**",
      "build/**",
      "out/**",
      ".remotion/**",
      ".agents/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      local: localPlugin,
    },
    rules: {
      "local/no-cross-video-imports": "error",
    },
  },
  {
    files: ["scripts/**/*.mjs", "eslint.config.mjs"],
    languageOptions: {
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        URL: "readonly",
        fetch: "readonly",
        AbortSignal: "readonly",
      },
    },
  },
  eslintConfigPrettier,
];
