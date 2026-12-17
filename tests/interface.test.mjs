import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reviewDocument } from "../scripts/workspace/quality.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("the live example has actionable findings and a clean edit", () => {
  const content = read("analyzer.html").match(/<textarea id="trial-source"[^>]*>([^<]*)<\/textarea>/)[1];
  const check = content => reviewDocument({ title: "Example", content });
  assert.deepEqual(check(content).map(f => [f.rule, f.line]), [
    ["placeholder", 5], ["internal-link", 7],
  ]);
  assert.deepEqual(check(content.replace("TODO", "Start the server.").replace("#setup", "#local-preview")), []);
});

function luminance(hex) {
  const channels = hex.match(/../g).map(pair => parseInt(pair, 16) / 255)
    .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
  return channels.reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
}

test("semantic text and primary action colors meet 4.5:1 in both themes", () => {
  const themes = read("styles.css").match(/:root(?:\[data-theme="dark"\])?\s*\{[^}]+\}/g);
  assert.equal(themes.length, 2);
  for (const block of themes) {
    const colors = Object.fromEntries([...block.matchAll(/--([\w-]+): #([\da-f]{6});/gi)]
      .map(([, key, hex]) => [key, luminance(hex)]));
    function check(a,b) {
      const [low, high] = [colors[a],colors[b]].sort((x,y) => x-y);
      assert.ok((high+.05)/(low+.05) >= 4.5, a + " on " + b);
    }
    for (const bg of ["bg","surface","raised","editor","accent-soft"])
      for (const fg of ["text","muted","accent","violet","error","warning"]) check(fg,bg);
    check("accent-ink","accent");
    check("action-ink","action");
  }
});

import { requestedFormat } from "../scripts/launch.mjs";
import { FORMATS } from "../scripts/workspace/model.mjs";

test("launcher consumes only known formats and preserves unrelated URL state", () => {
  const html = read("analyzer.html");
  for (const format of FORMATS) {
    assert.ok(html.includes('href="workspace.html?new=' + format + '"'));
    const page = {
      location: { href: "https://example.org/workspace.html?x=1&new=" + format + "#workspace" },
      history: { replaceState(_, title, url) { page.location.href = url.href; } },
    };
    assert.equal(requestedFormat(page), format);
    assert.equal(page.location.href, "https://example.org/workspace.html?x=1#workspace");
    assert.equal(requestedFormat(page), null);
  }
  assert.equal(requestedFormat({location: {href: "https://example.org/?new=unsupported"}}), null);
});

test("tool and documentation pages expose the same six destinations and valid topic anchors", () => {
  const destinations = [
    ["index.html", "Home"], ["workspace.html", "My documents"],
    ["docs.html", "Docs"], ["samples.html", "Examples"], ["blog.html", "Blog"], ["index.html#faq", "FAQ"],
  ];
  for (const file of ["analyzer.html", ...destinations.slice(1).filter(([url]) => !url.includes("#")).map(([url]) => url), "api.html",
    "documentation.html", "using-workspace.html", "learn.html", "running.html", "history.html"]) {
    const html = read(file);
    const nav = html.match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/)[1];
    const links = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
    assert.deepEqual(links.map(([, href, name]) => [href, name]), destinations, file);
    assert.equal(links.filter(([tag]) => tag.includes("aria-current")).length, 1);
    for (const [, ref] of html.matchAll(/<a\s+href="([^"]+)"/g)) {
      if (ref.includes(":")) continue;
      const [path, anchor] = ref.split("#");
      const page = path.split("?")[0] || file;
      if (anchor && page.endsWith(".html"))
        assert.ok(read(page).includes('id="' + anchor + '"'), file + " → " + ref);
    }
  }
});

test("import and collection filtering are reachable outside backup options", () => {
  const sidebar = read("workspace.html").split('<aside id="sidebar"')[1].split("</aside>")[0];
  const visible = sidebar.split("<details")[0];
  assert.match(visible, /id="import"/);
  assert.match(visible, /id="collection-filter"/);
  assert.match(visible, /id="search-docs"/);
});
