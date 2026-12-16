import test from "node:test";
import assert from "node:assert/strict";
import { assess, profiles } from "../scripts/workspace/readiness.mjs";
import { health, comparison } from "../scripts/workspace/collection.mjs";
import {
  makeDocument,
  backupJSON,
  parseBackup,
} from "../scripts/workspace/model.mjs";

const rules = (source, options) =>
  assess(source, options).findings.map((f) => f.rule);
test("applicability and score use distinct failed rules", () => {
  assert.equal(assess("").score, null);
  const r = assess("# Guide\nTODO\nTODO");
  assert.equal(r.dimensions.Recovery, null);
  assert.equal(r.findings.length, 2);
  const n = Object.keys(r.checks).length;
  assert.equal(r.score, Math.round((100 * (n - 1)) / n));
  for (const f of r.findings)
    for (const field of [
      "severity",
      "category",
      "line",
      "evidence",
      "message",
      "explanation",
      "correction",
      "confidence",
      "impact",
    ])
      assert.ok(f[field]);
});
test("line targets, empty sibling and code exclusion", () => {
  const r = assess(
    "# Guide\n## Empty\n## Next\nText\n[broken](#absent)\n\n~~~text\nTODO\n1. Delete\n~~~\n`TODO`",
  );
  assert.deepEqual(
    r.findings.map((f) => [f.rule, f.line]),
    [
      ["internal-link", 5],
      ["empty-section", 2],
    ],
  );
});
test("procedure cues and repeated Markdown markers", () => {
  const bad = rules("# Launch\n1. Open\n3. Delete the API key.");
  for (const rule of [
    "sequence",
    "setup",
    "success",
    "verify",
    "trouble",
    "recover",
    "destructive",
    "dependency",
  ])
    assert.ok(bad.includes(rule));
  assert.deepEqual(
    rules(
      "# Launch\nBefore starting obtain an API key.\n1. Enter the API key.\n1. Verify that Ready appears.\nIf this fails, retry.",
    ),
    [],
  );
});
test("audience assumptions affect dependency checks", () => {
  const input = "# Setup\n1. Open a terminal.";
  assert.ok(rules(input).includes("dependency"));
  for (const audience of ["Experienced developer", "Custom"])
    assert.ok(
      !rules(input, { audience, knowledge: "Shell commands" }).includes(
        "dependency",
      ),
    );
});
test("profile classification and overrides", () => {
  for (const profile of Object.keys(profiles))
    assert.equal(assess("# " + profile).profile, profile);
  assert.ok(rules("# API reference").includes("request"));
  assert.deepEqual(rules("# API reference\nGET /orders\nResponse 200 OK"), []);
  assert.ok(
    !rules("# API reference", { profile: "General" }).includes("request"),
  );
});
test("technical checks never run examples and respect prior assignments", () => {
  const source =
    "~~~bash\nexport NAME=test\nrun --user-id $NAME\nrun --user_id $OTHER |\n~~~";
  assert.deepEqual(rules(source), ["variable", "flag", "continuation"]);
  assert.deepEqual(rules("~~~\nhello\n~~~"), ["language"]);
});
test("standards detect phrasing, terms and acronym review cues", () => {
  const r = rules("# Guide\nThe CLI is used as needed.", {
    terms: "used=applied",
  });
  for (const rule of ["acronym", "terms", "passive", "vague"])
    assert.ok(r.includes(rule));
});
test("restored Markdown retains assessment and collection comparison", () => {
  const old = makeDocument("A", "# Guide\nLog in. TODO");
  const next = makeDocument("B", "# Guide\nSign in.");
  const restored = parseBackup(backupJSON([old, next]));
  assert.deepEqual(assess(restored[0].content), assess(old.content));
  assert.match(health(restored).terms, /log in/);
  assert.match(comparison(old.content, next.content), /Current · 100%/);
});
