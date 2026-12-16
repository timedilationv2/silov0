import { reviewDocument } from "./workspace/quality.mjs";

const source = document.querySelector("#trial-source");
const list = document.querySelector("#trial-findings");
const status = document.querySelector("#trial-status");
const reset = document.querySelector("#trial-reset");
const fix = document.querySelector("#trial-fix");
let timer;

function review() {
  clearTimeout(timer);
  const content = source.value;
  const findings = reviewDocument({ title: "Example", content });
  reset.disabled = content === source.defaultValue;
  fix.hidden = content !== source.defaultValue;
  status.textContent = !content.trim() ? "Enter Markdown to review" :
    findings.length ? findings.length + (findings.length === 1 ? " issue" : " issues") :
    "No structural findings. Check facts separately.";
  list.replaceChildren(...findings.map(({line, message}) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const location = document.createElement("span");
    location.textContent = "Line " + line;
    button.append(location, " ", message);
    button.onclick = () => {
      const lines = content.split("\n");
      const start = lines.slice(0, line - 1).reduce((n, s) => n + s.length + 1, 0);
      source.focus();
      source.setSelectionRange(start, start + (lines[line - 1] || "").length);
    };
    item.append(button);
    return item;
  }));
}
source.oninput = () => {
  clearTimeout(timer);
  list.replaceChildren();
  reset.disabled = false;
  fix.hidden = true;
  timer = setTimeout(review, 220);
};
fix.onclick = () => {
  if (source.value !== source.defaultValue) return;
  source.value = source.defaultValue
    .replace("TODO", "Run the local server from the project folder.")
    .replace("#setup", "#local-preview");
  review();
  source.focus();
};
reset.onclick = () => {
  source.value = source.defaultValue;
  review();
  source.focus();
};
review();
document.querySelector("#try-review").hidden = false;
