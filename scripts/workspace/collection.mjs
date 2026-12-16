import { assess } from "./readiness.mjs";

export function health(docs) {
  const rows = [],
    login = [],
    signin = [];
  for (const doc of docs) {
    if (doc.format !== "markdown") continue;
    const result = assess(doc.content);
    rows.push({
      title: doc.title,
      score: result.score,
      count: result.findings.length,
    });
    if (/\blog in\b/i.test(doc.content)) login.push(doc.title);
    if (/\bsign in\b/i.test(doc.content)) signin.push(doc.title);
  }
  return {
    rows,
    skipped: docs.length - rows.length,
    terms:
      login.length && signin.length
        ? "Check “log in” in " +
          login.join(", ") +
          " against “sign in” in " +
          signin.join(", ")
        : "",
  };
}

export function comparison(previous, current) {
  const describe = (content) => {
    const r = assess(content);
    return r.score === null
      ? "unscored"
      : r.score + "% passed (" + Object.keys(r.checks).length + " checks)";
  };
  return (
    "Selected revision · " +
    describe(previous) +
    " → Current · " +
    describe(current)
  );
}
