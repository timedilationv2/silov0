import { assess, profiles, audiences } from "./workspace/readiness.mjs";

const $ = (id) => document.getElementById(id);
const source = $("trial-source");
const example =
  "# Connect a service\n\n1. Open the dashboard.\n3. Enter your API key.\n4. Click here.";
let timer, baseline, report, lastExample;
function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function jump(line) {
  const start = source.value
    .split("\n", line - 1)
    .reduce((n, s) => n + s.length + 1, 0);
  source.focus();
  source.setSelectionRange(
    start,
    source.value.indexOf("\n", start) < 0
      ? source.value.length
      : source.value.indexOf("\n", start),
  );
}
function entry(title, line, description) {
  const item = el("details", "");
  const button = el("button", "Edit line " + line);
  button.onclick = () => jump(line);
  item.append(el("summary", title), el("p", description), button);
  return item;
}
$("profile").add(new Option("Automatic", ""));
for (const name of ["General", ...Object.keys(profiles)])
  $("profile").add(new Option(name, name));
for (const name of Object.keys(audiences))
  $("audience").add(new Option(name, name));
function review() {
  clearTimeout(timer);
  $("custom").hidden = $("audience").value !== "Custom";
  const options = Object.fromEntries(
    ["profile", "terms", "limit", "audience", "knowledge"].map((id) => [
      id,
      $(id).value,
    ]),
  );
  report = { ...assess(source.value, options), options };
  const { findings, dimensions, profile, score, steps, checks } = report;
  $("trial-reset").disabled = source.value === source.defaultValue;
  $("trial-fix").hidden =
    source.value !== source.defaultValue && source.value !== example;
  $("trial-status").textContent =
    score === null
      ? "Paste a draft"
      : findings.length
        ? findings.length + (findings.length === 1 ? " issue" : " issues")
        : "No structural findings";
  $("score").toggleAttribute("data-empty", score === null);
  $("score").textContent =
    score === null
      ? "Unscored"
      : score +
        "%" +
        (baseline == null ? "" : " · previously " + baseline + "%");
  $("baseline").disabled = $("download").disabled = score === null;
  $("coverage").textContent =
    profile +
    " · " +
    Object.values(dimensions).filter((v) => v !== null).length +
    "/6 areas assessed";
  $("rules").textContent =
    "Applicable checks (" +
    Object.keys(checks).length +
    ") · " +
    Object.keys(checks).join(", ");
  $("metrics").replaceChildren(
    ...Object.entries(dimensions).map(([name, value]) => {
      const row = el("div", name);
      if (value !== null) {
        const bar = el("progress", "");
        bar.max = 100;
        bar.value = value;
        bar.setAttribute("aria-label", name);
        row.append(bar);
      }
      row.append(el("span", value === null ? "Untested" : value + "%"));
      return row;
    }),
  );
  const errors = findings.filter((f) => f.severity === "error").length;
  $("count").textContent =
    errors +
    " blocking error" +
    (errors === 1 ? "" : "s") +
    " · " +
    (findings.length - errors) +
    " review prompt" +
    (findings.length - errors === 1 ? "" : "s");
  $("trial-findings").replaceChildren(
    ...findings.map((f) => {
      const item = entry(
        "L" + f.line + " · " + f.severity + " · " + f.message,
        f.line,
        [f.category, f.confidence, f.explanation, f.impact, f.correction].join(
          " · ",
        ),
      );
      item.insertBefore(el("code", f.evidence), item.children[1]);
      return item;
    }),
  );
  if (!findings.length)
    $("trial-findings").textContent =
      score === null
        ? "Enter Markdown above."
        : "No issues detected by the applicable checks. Verify the instructions independently.";
  const byLine = new Map();
  for (const f of findings) {
    if (!byLine.has(f.line)) byLine.set(f.line, []);
    byLine.get(f.line).push(f);
  }
  $("walk").replaceChildren(
    ...steps.map((step) => {
      const issues = byLine.get(step.line) || [];
      return entry(
        step.action + (issues.length ? " · Potential obstacle" : ""),
        step.line,
        "Assumes " +
          step.known +
          ". Needs " +
          step.needs +
          ". " +
          issues
            .map((f) => [f.message, f.impact, f.correction].join(". "))
            .join(" "),
      );
    }),
  );
  if (!steps.length)
    $("walk").textContent =
      "Add numbered steps or try the live example to see a walkthrough.";
}
source.oninput = () => {
  clearTimeout(timer);
  $("trial-fix").hidden = true;
  $("trial-reset").disabled = false;
  $("report").inert = $("reader").inert = true;
  timer = setTimeout(() => {
    $("report").inert = $("reader").inert = false;
    review();
  }, 220);
};
function load(value) {
  if(value===example || value===source.defaultValue){
    $("comparison").hidden=true;
    baseline=null;
  }
  lastExample = value;
  source.value = value;
  source.scrollTop = 0;
  $("report").inert = $("reader").inert = false;
  review();
  source.focus();
  source.setSelectionRange(0, 0);
  source.scrollTop = 0;
}
$("analyze").onclick = () => {
  source.focus();
  if (source.value === source.defaultValue) source.select();
};
$("example").onclick = () => {
  if (
    source.value.trim() &&
    source.value !== source.defaultValue &&
    !confirm("Replace this draft with the example?")
  )
    return;
  load(example);
  $("report").scrollIntoView();
};
$("trial-reset").onclick = () => {
  if (
    source.value &&
    source.value !== example &&
    source.value !== lastExample &&
    !confirm("Replace the current draft with the original example?")
  )
    return;
  baseline = null;
  load(source.defaultValue);
};
$("trial-fix").onclick = () => {
  $("comparison").querySelector("pre").textContent=source.value;
  $("comparison").hidden=false;
  baseline=report.score;
  load(
    source.value === example
      ? "# Connect a service\n\nBefore starting, obtain an API key from your administrator.\n\n1. Open the dashboard.\n2. Enter your API key.\n3. Select Connect.\n4. Verify that Connected appears.\n\nIf connection fails, request a fresh key and retry."
      : source.defaultValue
          .replace("TODO", "Start the local server.")
          .replace("#setup", "#local-preview"),
  );
};
for (const id of ["profile", "terms", "limit", "audience", "knowledge"])
  $(id).oninput = () => {
    baseline = null;
    review();
  };
$("baseline").onclick = () => {
  baseline = report.score;
  review();
};
$("download").onclick = () => {
  const link = el("a", "");
  link.download = "ember-assessment.json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...report, baseline }, null, 2)], {
      type: "application/json",
    }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
const standardsKey = "silov-standards-v1";
$("save-standard").onclick = () => {
  try {
    localStorage.setItem(
      standardsKey,
      JSON.stringify(
        Object.fromEntries(
          ["profile", "terms", "limit"].map((id) => [id, $(id).value]),
        ),
      ),
    );
    $("saved").textContent =
      "Saved in this browser for future homepage reviews.";
  } catch {
    $("saved").textContent = "Browser storage unavailable.";
  }
};
try {
  const saved = JSON.parse(localStorage.getItem(standardsKey));
  if (saved)
    for (const id of ["profile", "terms", "limit"])
      if (typeof saved[id] === "string") $(id).value = saved[id];
} catch {
  $("saved").textContent = "Could not read saved standards.";
}
document.querySelector('a[href="#standards"]').onclick = () => {
  $("standards").open = true;
};
review();
$("try-review").hidden = false;
let title="Reviewed draft";
const params=new URLSearchParams(location.search);
if(params.has("demo")) load(example);
if(params.has("copy")){
  try{
    const draft=JSON.parse(sessionStorage.getItem("ember-review"));
    if(!draft?.content) throw Error();
    title=draft.title||title;
    load(draft.content);
    $("origin").textContent="Reviewing a copy of "+title+". The original stays unchanged.";
    sessionStorage.removeItem("ember-review");
  }catch{
    $("origin").textContent="Copy unavailable. Showing the sample instead. Reopen your original to try again.";
  }
}
$("keep-copy").onclick=()=>{
  if(!source.value.trim() || source.value.length>1000000){
    $("origin").textContent="Enter 1 to 1,000,000 characters to save a copy.";
    return;
  }
  try{
    sessionStorage.setItem("ember-work",JSON.stringify({title,content:source.value}));
    location.assign("workspace.html?reviewed=1");
  }catch{
    $("origin").textContent="Unable to transfer. Copy your text before leaving.";
  }
};
