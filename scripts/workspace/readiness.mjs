import { inspectExamples } from "./technical.mjs";
import { reviewDocument } from "./quality.mjs";

export const profiles = {
  "Installation guide": [
    /\binstall(?:ation)?\b/i,
    /requirements|environment|supported|prerequisites/i,
    "system requirements",
  ],
  "API reference": [
    /API reference|^(?:GET|POST|DELETE|PUT|PATCH) \//im,
    /response|returns|status code/i,
    "response and status",
  ],
  "Troubleshooting guide": [/troubleshoot/i, /cause|diagnos/i, "diagnosis"],
  "Quick-start guide": [
    /quick[ -]?start/i,
    /first |example|try /i,
    "a first example",
  ],
  "Release notes": [/release notes/i, /\d+\.\d+|version/i, "release version"],
  "Enterprise policy": [/policy/i, /scope|applies to/i, "scope"],
  "Maintenance procedure": [
    /maintenance/i,
    /safety|precaution|warning/i,
    "safety precautions",
  ],
  "Standard operating procedure": [
    /\bSOP\b|standard operating/i,
    /responsib|owner|role/i,
    "responsible roles",
  ],
  "User manual": [
    /user manual/i,
    /getting started|overview/i,
    "an orientation",
  ],
  "Knowledge base article": [
    /knowledge base/i,
    /solution|answer|resolution/i,
    "a resolution",
  ],
};
export const audiences = {
  "First-time user": "Basic navigation only",
  "Experienced developer": "Shell commands and environment variables",
  "System administrator": "Shell commands and administrator permissions",
  "Field technician": "Equipment controls and safety procedures",
  "Corporate employee": "Company sign-in and office tools",
  Custom: "",
};
const structural = {
  title: "Name the document.",
  h1: "Add a # title.",
  hierarchy: "Use the next heading level.",
  "duplicate-heading": "Give each section a distinct label.",
  "empty-heading": "Name the section.",
  "empty-code": "Supply a complete example.",
  "internal-link": "Correct the fragment or add the target heading.",
  "image-alt": "Describe the image.",
  "long-paragraph": "Split this paragraph.",
  placeholder: "Replace the draft text.",
};
const impacts = {
  Structure: "Readers may lose their place or miss content.",
  Readability: "Readers may interpret the action differently.",
  Terminology: "Readers may mistake one concept for two.",
  Procedure: "Readers may be unable to finish or confirm success.",
  Recovery: "Readers may be unable to recover safely.",
  Technical: "Readers may lack information needed to use this example.",
};

export function assess(content, options = {}) {
  content = content.replace(/\r\n?/g, "\n");
  const lines = content.split("\n");
  const findings = [],
    checks = new Map(),
    steps = [];
  function test(
    category,
    rule,
    line,
    message,
    correction,
    severity = "warning",
    confidence = "Heuristic",
    explanation = message,
  ) {
    checks.set(rule, category);
    if (!line) return;
    findings.push({
      category,
      rule,
      line,
      evidence: lines[line - 1],
      message,
      correction,
      severity,
      confidence,
      explanation,
      impact: impacts[category],
    });
  }
  inspectExamples(lines, test);
  let fence;
  const prose = lines.map((s) => {
    if (fence) {
      if (s.trim().startsWith(fence) && !s.trim().slice(fence.length).trim())
        fence = null;
      return "";
    }
    fence = s.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    return fence || /^(?:    |\t)/.test(s)
      ? ""
      : s.replace(/`[^`]*`/g, " ").replace(/\]\([^)]*\)/g, "]");
  });
  const text = prose.join("\n");
  const first = prose.findIndex((s) => s.trim()) + 1;
  const profile =
    options.profile ||
    Object.keys(profiles).find((k) => profiles[k][0].test(text)) ||
    "General";
  const knowledge =
    audiences[options.audience || "First-time user"] ||
    options.knowledge ||
    "No assumed knowledge";
  const analysis = {
    profile,
    knowledge,
    findings,
    steps,
    verification: "Untested · no commands run",
  };
  if (first) {
    for (const rule of [
      "h1",
      "hierarchy",
      "duplicate-heading",
      "empty-heading",
      "placeholder",
      "empty-section",
    ])
      checks.set(rule, "Structure");
    for (const [rule, pattern] of [
      ["internal-link", /\]\(#/],
      ["image-alt", /!\[/],
      ["empty-code", /```|~~~/],
      ["long-paragraph", /\S+\s+\S+/],
    ])
      if (pattern.test(content))
        checks.set(
          rule,
          rule === "long-paragraph" ? "Readability" : "Structure",
        );
    for (const f of reviewDocument({ content, title: "Draft" })) {
      if (f.rule === "placeholder") continue;
      test(
        f.rule === "long-paragraph" ? "Readability" : "Structure",
        f.rule,
        f.line,
        f.message,
        structural[f.rule],
        f.severity,
        f.severity === "error" ? "Parser error" : "Review",
        f.explanation,
      );
    }
  }
  if (
    first &&
    /^(Installation guide|Maintenance procedure|Quick-start guide|Standard operating procedure)$/.test(
      profile,
    )
  )
    test(
      "Procedure",
      "steps",
      !/^ {0,3}\d+[.)]\s+/m.test(text) && first,
      "No numbered steps detected",
      "Show the procedure in execution order.",
    );
  if (first && Object.hasOwn(profiles, profile)) {
    const [, pattern, need] = profiles[profile];
    test(
      "Structure",
      "profile",
      !pattern.test(text) && first,
      "No clear mention of " + need,
      "Include " + need + " for this document type.",
    );
  }
  let heading,
    previous,
    marker,
    warned = false;
  const introduced = new Set();
  const acronyms = new Set();
  prose.forEach((s, i) => {
    const line = i + 1;
    if (lines[i].trim()) {
      const depth = s.match(/^ {0,3}(#{1,6})\s/)?.[1].length;
      if (heading && depth && depth <= heading.depth)
        test(
          "Structure",
          "empty-section",
          heading.line,
          "Section has no body",
          "Add content or remove this heading.",
        );
      heading = depth ? { depth, line } : null;
    }
    if (!s.trim()) return;
    test(
      "Structure",
      "placeholder",
      /\b(TODO|TBD|FIXME)\b|\[(Describe|Explain|List|Provide|Specify|State|Document|Required|Task name|version|YYYY-MM-DD)/i.test(
        s,
      ) && line,
      "Unresolved placeholder",
      "Replace drafting guidance with final text.",
    );
    const step = s.match(/^ {0,3}(\d+)([.)])\s+(.+)/);
    if (!step && s.trim()) previous = null;
    if (step) {
      const n = Number(step[1]);
      test(
        "Procedure",
        "sequence",
        previous && n !== 1 && n !== previous + 1 && line,
        "Unexpected step number after " + previous,
        "Check the order and supply any omitted action.",
      );
      test(
        "Structure",
        "markers",
        previous && marker !== step[2] && line,
        "List delimiter changed",
        "Use one numbering style.",
      );
      previous = n;
      marker = step[2];
      const key = /\b(API key|access token)\b/i.exec(s)?.[0];
      const needs =
        key ||
        (/\bsudo\b/i.test(lines[i])
          ? "administrator permissions"
          : /\bterminal\b/i.test(s)
            ? "shell commands"
            : "");
      const obtains = /\b(create|obtain|generate|request|get)\b/i.test(s);
      const known =
        needs &&
        (knowledge.toLowerCase().includes(needs.toLowerCase()) ||
          introduced.has(needs.toLowerCase()));
      const missing = needs && !known && !obtains;
      test(
        "Procedure",
        "dependency",
        missing && line,
        "Unintroduced requirement: " + needs,
        "Explain how to obtain " + needs + " before this step.",
      );
      test(
        "Recovery",
        "destructive",
        /\b(delete|erase|wipe|factory reset)\b/i.test(s) && !warned && line,
        "Possible data loss without a nearby warning",
        "Explain the consequences and backup options before the action.",
      );
      steps.push({
        line,
        action: lines[i],
        needs: needs || "No specific dependency detected",
        known: known ? needs : knowledge,
      });
    }
    if (
      /API key|access token/i.test(s) &&
      /create|obtain|generate|request|get |need|require|have/i.test(s)
    )
      introduced.add(s.match(/API key|access token/i)[0].toLowerCase());
    warned = /warning|caution|irreversible/i.test(s);
    if (/^#/.test(s)) return;
    test(
      "Readability",
      "vague",
      /\b(as needed|appropriate|simply|do this|click here|handle it|configure it)\b/i.test(
        s,
      ) && line,
      "Ambiguous instruction",
      "Name the control, action and conditions.",
    );
    test(
      "Readability",
      "passive",
      /\b(is|are|must be|should be) \w+ed\b/i.test(s) && line,
      "Possible passive voice",
      "Name the actor if the reader performs this action.",
    );
    test(
      "Readability",
      "length",
      s
        .split(/[.!?]/)
        .some((x) => x.trim().split(/\s+/).length > (options.limit || 30)) &&
        line,
      "Long sentence",
      "Separate actions into shorter sentences.",
    );
    for (const [word] of s.matchAll(/\b[A-Z]{2,6}\b/g)) {
      if (
        /^(TODO|FIXME|TBD|GET|POST|PUT|DELETE|PATCH|URL|HTML|HTTP|HTTPS|API|OK)$/.test(
          word,
        ) ||
        acronyms.has(word)
      )
        continue;
      acronyms.add(word);
      test(
        "Terminology",
        "acronym",
        !s.includes("(" + word + ")") && line,
        "Possibly undefined acronym: " + word,
        "Spell out " + word + " at first use.",
      );
    }
  });
  if (heading)
    test(
      "Structure",
      "empty-section",
      heading.line,
      "Section has no body",
      "Add content or remove this heading.",
    );
  if (steps.length) {
    const start = steps[0].line,
      end = steps.at(-1).line;
    test(
      "Procedure",
      "setup",
      !/prerequi|before|require|you need|have /i.test(
        prose.slice(0, start - 1).join(" "),
      ) && start,
      "No clear prerequisites",
      "List required access, tools and environment before starting.",
    );
    test(
      "Procedure",
      "success",
      !/expect|should see|displays?|appears?|will see/i.test(text) && end,
      "Expected outcome unclear",
      "Describe the visible success state.",
    );
    test(
      "Procedure",
      "verify",
      !/verify|confirm|check|test /i.test(prose.slice(end - 1).join(" ")) &&
        end,
      "No final verification detected",
      "Add a final check and its expected result.",
    );
    test(
      "Recovery",
      "trouble",
      !/troubleshoot|if .*fail|error/i.test(text) && end,
      "No troubleshooting cue",
      "Explain a likely failure and its cause.",
    );
    test(
      "Recovery",
      "recover",
      !/restore|retry|roll back|undo|revert/i.test(text) && end,
      "No recovery cue",
      "Document retry or rollback instructions.",
    );
  }
  for (const pair of ["log in=sign in", ...(options.terms || "").split("\n")]) {
    const [avoid, prefer] = pair.split("=").map((s) => s.trim());
    if (
      !avoid ||
      !prefer ||
      !first ||
      (pair === "log in=sign in" &&
        !options.terms?.includes(pair) &&
        !text.toLowerCase().includes(prefer))
    )
      continue;
    const at = prose.findIndex((s) =>
      s.toLowerCase().includes(avoid.toLowerCase()),
    );
    test(
      "Terminology",
      "terms",
      at + 1,
      "Check terminology: " + avoid,
      "Consider “" + prefer + "”.",
    );
  }
  if (first && profile === "API reference") {
    test(
      "Technical",
      "request",
      !/\b(GET|POST|PUT|DELETE|PATCH)\s+\//.test(content) && first,
      "No HTTP operation detected",
      "Show the method and endpoint.",
    );
    test(
      "Technical",
      "status",
      !/\b[245]\d\d\b/.test(content) && first,
      "No response code detected",
      "Show the expected status code and response.",
    );
  }
  findings.sort(
    (a, b) =>
      Number(b.severity === "error") - Number(a.severity === "error") ||
      a.line - b.line,
  );
  const failed = new Set(findings.map((f) => f.rule));
  const score = (rules) =>
    rules.length
      ? Math.round(
          (100 * rules.filter((r) => !failed.has(r)).length) / rules.length,
        )
      : null;
  const dimensions = Object.fromEntries(
    Object.keys(impacts).map((c) => [
      c,
      score([...checks.keys()].filter((r) => checks.get(r) === c)),
    ]),
  );
  return {
    ...analysis,
    dimensions,
    checks: Object.fromEntries(checks),
    score: score([...checks.keys()]),
  };
}
