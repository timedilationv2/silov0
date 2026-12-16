import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");

test("reading pages and Markdown indexes are current", () => {
  execFileSync(process.execPath, ["scripts/build-docs.mjs", "--check"]);
});

for (const [section, dir] of [
  ["docs", "manual"],
  ["blog", "blog"],
]) {
  test(
    section + " indexes every source once and serves original Markdown",
    () => {
      const html = read(section + ".html");
      const sources = JSON.parse(html.match(/id="corpus">(.+)<\/script>/)[1]);
      const files = readdirSync("docs/" + dir).filter(
        (f) => f.endsWith(".md") && f !== "README.md",
      );
      assert.equal(sources.length, files.length);
      for (const file of files) {
        const md = read("docs/" + dir + "/" + file);
        assert.equal(sources.filter((s) => s === md).length, 1);
        assert.ok(
          read("docs/" + dir + "/README.md").includes("](" + file + ")"),
        );
        const page = section + "-" + file.replace(".md", ".html");
        assert.ok(html.includes('href="' + page + '"'));
        const article = read(page);
        assert.equal(
          JSON.parse(article.match(/id="markdown">(.+)<\/script>/)[1]),
          md,
        );
        assert.ok(
          article.includes('href="' + section + '.html" aria-current="page"'),
        );
      }
    },
  );
}
test("generated local links, resources and section targets resolve", () => {
  for (const page of readdirSync(".").filter(
    (p) => /^(docs|blog)(-|\.)/.test(p) && p.endsWith(".html"),
  )) {
    const html = read(page);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, page);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url.includes(":")) continue;
      const [target, anchor] = url.split("#");
      const dest = read(target || page);
      if (anchor)
        assert.ok(dest.includes('id="' + anchor + '"'), page + " " + url);
    }
  }
});
