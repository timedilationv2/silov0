import { readFileSync, writeFileSync } from "node:fs";
import { marked } from "../assets/vendor/marked.esm.js";
import { slug } from "./workspace/quality.mjs";

// Only repository-authored Markdown enters this static build.
const guides = [
  ["first-review", "Start here", "Tutorial"],
  ["workspace", "Write and edit", "How-to"],
  ["reader", "Write and edit", "Walkthrough"],
  ["scoring", "Review", "Reference"],
  ["recovery", "Manage documents", "How-to"],
  ["troubleshooting", "Manage documents", "Troubleshooting"],
];
const essays = [
  ["why", "Origins", "Personal essay"],
  ["score", "Under the hood", "Experiment"],
  ["journey", "Looking ahead", "Notebook"],
];
const read = (path) => readFileSync(path, "utf8");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
function emit(file, body) {
  if (process.argv.includes("--check")) {
    if (read(file) !== body) throw Error("Run npm run docs to update " + file);
  } else writeFileSync(file, body);
}
const header = read("analyzer.html")
  .match(/<header class="site-header">[\s\S]*?<\/header>/)[0]
  .replace(' aria-current="page"', "");
const mapping = new Map();
const sections = [
  {
    id: "docs",
    dir: "manual",
    title: "Documentation",
    intro:
      "Learn how to review a draft, explain a finding and keep your work safe.",
    items: guides,
  },
  {
    id: "blog",
    dir: "blog",
    title: "Building Ember",
    intro:
      "My notes on technical writing, the code behind the editor and what I want to try next.",
    items: essays,
  },
];
for (const section of sections) {
  section.items = section.items.map(([key, group, type], i) => {
    const source = "docs/" + section.dir + "/" + key + ".md";
    const md = read(source);
    const [title, summary] = md.slice(2).split("\n\n");
    const date = md.match(/^_Written (.+)_$/m)?.[1];
    const url = section.id + "-" + key + ".html";
    mapping.set(key, url);
    return {
      key,
      date,
      group,
      type,
      source,
      md,
      title,
      summary,
      url,
      number: String(i + 1).padStart(2, "0"),
    };
  });
}
for (const section of sections) {
  const { id, items, title, dir, intro } = section;
  const blog = id === "blog";
  const home = id + ".html";
  const label = blog ? "Blog" : "Documentation";
  const nav = header.replace(
    'href="' + home + '"',
    'href="' + home + '" aria-current="page"',
  );
  const extra = blog
    ? '<a href="docs.html">Read the documentation →</a>'
    : '<a href="using-workspace.html">Workspace guide</a><a href="running.html">Local setup</a><a href="api.html">Local API</a><a href="documentation.html">Developer resources</a>';
  const index = items
    .map((a) => "## [" + a.title + "](" + a.key + ".md)\n\n" + a.summary)
    .join("\n\n");
  emit(
    "docs/" + dir + "/README.md",
    "# " + title + "\n\n" + intro + "\n\n" + index + "\n",
  );
  for (const article of [null, ...items]) {
    const headings = [];
    const html = article
      ? marked
          .parse(article.md.split("\n").slice(2).join("\n"))
          .replace(
            /href="(?:\.\.\/(?:manual|blog)\/)?([\w-]+)\.md"/g,
            (_, key) => {
              if (!mapping.has(key)) throw Error(key);
              return 'href="' + mapping.get(key) + '"';
            },
          )
          .replaceAll('href="../../', 'href="')
          .replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
            const hash = slug(text);
            headings.push({ hash, text });
            return `<h2 id="${hash}"><a href="#${hash}">${text}</a></h2>`;
          })
          .replaceAll(
            "<table>",
            '<div class="table-wrap" tabindex="0" role="region" aria-label="Reference table"><table>',
          )
          .replaceAll("</table>", "</table></div>")
      : "";
    const pageTitle = article?.title || title;
    const i = items.indexOf(article);
    const previous = items[i - 1],
      next = items[i + 1];
    const contents = items
      .map(
        (
          a,
          j,
        ) => `${items[j - 1]?.group === a.group ? "" : "<strong>" + a.group + "</strong>"}
 <a href="${a.url}"${article === a ? ' aria-current="page"' : ""}>${a.title}</a>`,
      )
      .join("");
    const toc = headings
      .map((h) => `<a href="#${h.hash}">${h.text}</a>`)
      .join("");
    const list = items
      .map(
        (a) =>
          `<a class="entry" href="${a.url}"><span>${a.number}</span><div><small>${a.type} · ${a.date || a.group}</small><h2>${a.title}</h2><p>${a.summary}</p></div><span aria-hidden="true">↗</span></a>`,
      )
      .join("");
    emit(
      article?.url || home,
      `<!doctype html>
<html lang="en" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle} — Ember</title>
<meta name="description" content="${escape(article?.summary || intro)}">
<link rel="icon" href="assets/silov.svg"><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="library.css">
<script defer src="scripts/site.js"></script><script defer src="scripts/library.js"></script>
</head><body class="library ${id}">
<a class="skip-link" href="#main">Skip to content</a>
${nav}
<div class="shelf">
<aside><a class="shelf-title" href="${home}">${label}</a>
<details open class="topics"><summary>Browse ${blog ? "posts" : "guides"}</summary>
<nav aria-label="${label} topics">${contents}<strong>More</strong>${extra}</nav></details></aside>
<main id="main" tabindex="-1">
<div class="kicker">${article ? `<a href="${home}">${label}</a> / ${article.type} · ${article.number}` : blog ? "Project journal" : "Ember / User manual"}</div>
<h1>${pageTitle}</h1>
${
  article
    ? `<details class="mobile-toc"><summary>On this page</summary>${toc}</details>
<article>${html}</article>
<a class="source" hidden download="${article.key}.md">Download Markdown ↓</a>
<script type="application/json" id="markdown">${JSON.stringify(article.md).replaceAll("<", "\\u003c")}</script>
<nav class="pager" aria-label="Reading order"><a href="${previous?.url || home}"><small>← ${previous ? "Previous" : "Index"}</small>${previous?.title || title}</a>
<a href="${next?.url || (blog ? "docs.html" : "blog.html")}"><small>Next →</small>${next?.title || (blog ? "Documentation" : "Building Ember")}</a></nav>`
    : `<p class="intro">${intro}</p>
<div class="search" hidden><label for="query">Search ${blog ? "the blog" : "documentation"}</label><input type="search" id="query" placeholder="${blog ? "Try “portfolio”" : "Try “restore backup”"}" autocomplete="off"><p role="status"></p></div>
<div class="entries">${list}</div>
<script type="application/json" id="corpus">${JSON.stringify(items.map((a) => a.md)).replaceAll("<", "\\u003c")}</script>`
}
</main>
<nav class="rail" aria-label="${article ? "On this page" : "Start here"}">${article ? "<strong>On this page</strong>" + toc : `<strong>Start here</strong><a href="${items[0].url}">${items[0].title} →</a><strong>Explore</strong><a href="${blog ? "docs.html" : "blog.html"}">${blog ? "Documentation" : "Building Ember"}</a><a href="samples.html">Writing examples</a>`}</nav>
</div></body></html>
`,
    );
  }
}
