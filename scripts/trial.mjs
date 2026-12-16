import { reviewDocument } from "./workspace/quality.mjs";

const source = document.querySelector("#trial-source");
const list = document.querySelector("#trial-findings");
const status = document.querySelector("#trial-status");
const reset = document.querySelector("#trial-reset");
let timer;

function review() {
  clearTimeout(timer);
  const content = source.value;
  const findings = reviewDocument({ title: "Example", content });
  reset.disabled = content === source.defaultValue;
  status.textContent = !content.trim() ? "Enter Markdown to review" :
    findings.length ? findings.length + (findings.length === 1 ? " finding" : " findings") :
    "No structural findings. Check facts separately.";
  list.replaceChildren(...findings.map(({line, message}) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = "L" + line + " · " + message;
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
  timer = setTimeout(review, 220);
};
reset.onclick = () => {
  source.value = source.defaultValue;
  review();
  source.focus();
};
review();
document.querySelector("#try-review").hidden = false;
