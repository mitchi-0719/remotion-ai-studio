import { posix } from "node:path";
import GithubSlugger from "github-slugger";
import MarkdownIt from "markdown-it";

export const github =
  "https://github.com/mitchi-0719/remotion-ai-studio-template";
const publicSite = "https://mitchi-0719.github.io/remotion-ai-studio/";
export const pages = [
  { source: "docs/index.md", file: "index.html", label: "はじめに" },
  { source: "docs/workflow.md", file: "workflow/", label: "動画制作" },
  { source: "docs/tts-setup.md", file: "tts-setup/", label: "音声合成" },
  {
    source: "docs/shared-components.md",
    file: "shared-components/",
    label: "共通コンポーネント",
  },
  {
    source: "docs/reference.md",
    file: "reference/",
    label: "環境・コマンド",
  },
  {
    source: "docs/license.md",
    file: "license/",
    label: "ライセンスと利用上の注意",
  },
  {
    source: "docs/github-template.md",
    file: "github-template/",
    label: "テンプレート運用",
  },
  {
    source: "CHANGELOG.md",
    file: "release-notes/",
    label: "リリースノート",
  },
  {
    source: "CONTRIBUTING.md",
    file: "contributing/",
    label: "コントリビュート",
  },
];

function linkFor(href, source, base) {
  if (href.startsWith(publicSite)) return base + href.slice(publicSite.length);
  if (href.startsWith("#") || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(href))
    return href;

  const pathname = href.split(/[?#]/u, 1)[0];
  const suffix = href.slice(pathname.length);
  // Keep the full query and fragment, including when both are present.
  const target = posix.normalize(posix.join(posix.dirname(source), pathname));
  const page = pages.find(({ source }) => source === target);
  if (page)
    return base + (page.file === "index.html" ? "" : page.file) + suffix;
  if (target.startsWith("docs/assets/"))
    return base + target.slice("docs/".length) + suffix;
  return `${github}/blob/main/${target}${suffix}`;
}

export const md = new MarkdownIt();

const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const source = token.attrGet("src");
  if (!source?.endsWith("/assets/studio-intro-preview.gif")) {
    return renderImage(tokens, index, options, env, renderer);
  }

  const fallback = source.replace(
    "studio-intro-preview.gif",
    "studio-intro-cover.jpg",
  );
  token.attrSet("src", fallback);
  const image = renderImage(tokens, index, options, env, renderer);
  return `<picture><source media="(prefers-reduced-motion: no-preference)" srcset="${md.utils.escapeHtml(source)}" type="image/gif">${image}</picture>`;
};

// 表のセル内でも改行できるよう、属性のない br タグだけを認識する。
md.inline.ruler.before("html_inline", "table_line_break", (state, silent) => {
  const tag = /^<br\s*\/?>/i.exec(state.src.slice(state.pos, state.posMax));
  if (!tag) return false;

  if (!silent) state.push("hardbreak", "br", 0);
  state.pos += tag[0].length;
  return true;
});

export function renderDocument(markdown, source, base) {
  const headings = new GithubSlugger();
  const env = { source };
  const publicMarkdown = markdown.replace(
    /^<!-- site:internal -->[\s\S]*?^<!-- site:end -->[ \t]*\n?/gm,
    "",
  );
  const tokens = md.parse(publicMarkdown, env);
  let title = "";
  const sections = [];
  for (const [index, token] of tokens.entries()) {
    if (token.type !== "heading_open") continue;
    const heading = tokens[index + 1];
    const label = heading.children.map(({ content }) => content).join("");
    const id = headings.slug(label);
    token.attrSet("id", id);
    if (token.tag === "h1") title = label;
    if (token.tag === "h2") sections.push({ id, label });
  }
  for (const token of tokens) {
    for (const child of token.children ?? []) {
      const attribute = child.type === "image" ? "src" : "href";
      const url = child.attrGet(attribute);
      if (url) child.attrSet(attribute, linkFor(url, source, base));
    }
  }

  return {
    title,
    sections,
    content: md.renderer.render(tokens, md.options, env),
  };
}

export function tableEntries(markdown) {
  const entries = new Map();
  const tokens = md.parse(markdown, {});
  let cells;
  for (const token of tokens) {
    if (token.type === "tr_open") cells = [];
    if (token.type === "inline" && cells) cells.push(token.content);
    if (token.type === "tr_close") {
      const [name, description, ...details] = cells;
      if (name?.startsWith("`") && name.endsWith("`") && description) {
        entries.set(name.slice(1, -1), {
          description: md.renderInline(description),
          details: details.length > 1 ? md.renderInline(details[0]) : undefined,
          studio: details.at(-1) ? md.renderInline(details.at(-1)) : undefined,
        });
      }
      cells = undefined;
    }
  }
  return entries;
}

export function sectionLead(markdown, section) {
  const tokens = md.parse(markdown, {});
  const headingIndex = tokens.findIndex(
    (token, index) =>
      token.type === "heading_open" && tokens[index + 1]?.content === section,
  );
  const text = tokens[headingIndex + 4];
  if (
    headingIndex < 0 ||
    tokens[headingIndex + 3]?.type !== "paragraph_open" ||
    text?.type !== "inline"
  ) {
    throw new Error(`Missing Markdown introduction for ${section}`);
  }
  return md.renderInline(text.content);
}
