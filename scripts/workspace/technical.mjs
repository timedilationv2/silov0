// Inspect literal examples only. No shell, network or language runtime.
export function inspectExamples(lines, test) {
  let fence, shell;
  const defined = new Set();
  const names = new Map();
  lines.forEach((line, index) => {
    const n = index + 1;
    if (!fence) {
      const opening = line.match(/^ {0,3}(`{3,}|~{3,})\s*(\S*)/);
      if (!opening) return;
      fence = opening[1];
      shell = /^(sh|shell|bash|zsh)$/i.test(opening[2]);
      test(
        "Technical",
        "language",
        !opening[2] && n,
        "Code fence has no language",
        "Identify the language or use text for output.",
      );
      return;
    }
    if (
      line.trim().startsWith(fence) &&
      !line.trim().slice(fence.length).trim()
    ) {
      fence = null;
      return;
    }
    if (!shell || /^\s*(#|$)/.test(line)) return;
    const assignment = line.match(/^\s*(?:export\s+)?([A-Z_]\w*)=/);
    const command = line.replace(/'[^']*'/g, "");
    for (const [, name] of command.matchAll(/\$\{?([A-Z_][A-Z_0-9]*)\b/g)) {
      if (["HOME", "USER", "PATH", "PWD", "SHELL"].includes(name)) continue;
      test(
        "Technical",
        "variable",
        !defined.has(name) && n,
        "No earlier shell assignment for " + name,
        "Document the environment variable or show how to set it.",
      );
    }
    if (assignment) defined.add(assignment[1]);
    for (const [flag] of command.matchAll(/--[a-z][a-z_-]*\b/gi)) {
      const key = flag.toLowerCase().replace(/[-_]/g, "");
      const prior = names.get(key);
      test(
        "Technical",
        "flag",
        prior && prior !== flag && n,
        "Parameter differs from " + prior,
        "Confirm the documented spelling for " + flag + ".",
      );
      names.set(key, flag);
    }
    test(
      "Technical",
      "continuation",
      /[|\\]\s*$/.test(command) &&
        (!lines[index + 1]?.trim() ||
          lines[index + 1].trim().startsWith(fence)) &&
        n,
      "Command appears unfinished",
      "Supply the missing continuation.",
    );
  });
}
