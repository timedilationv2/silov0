import { comparison } from "./collection.mjs";
// Keep the editor inert while flushing and selecting a previous save.
export async function showHistory(load, restore, current) {
  const dialog = document.getElementById("history-dialog");
  const get = (id) => dialog.querySelector("#" + id);
  const status = get("history-status");
  const list = get("history-list");
  const recover = get("recover");
  const source = get("history-source");
  const detail = get("history-detail");
  const closed = new Promise((resolve) =>
    dialog.addEventListener("close", resolve, { once: true }),
  );
  detail.hidden = true;
  recover.disabled = true;
  status.textContent = "Loading previous saves…";
  dialog.showModal();
  try {
    const rows = await load();
    if (!rows.length) {
      status.textContent =
        "No previous saves yet. Edit this document to begin its history.";
    } else {
      status.textContent =
        "Up to 20 previous saves stay in this browser. Backups include only the current version.";
      list.replaceChildren(
        ...rows.map(
          (row) =>
            new Option(
              "#" +
                row.revision +
                " · " +
                new Date(row.updatedAt).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                }),
            ),
        ),
      );
      list.onchange = () => {
        const row = rows[list.selectedIndex];
        get("history-meta").textContent = [
          row.title || "Untitled",
          row.format,
          row.collection,
          new Date(row.updatedAt).toLocaleString(),
        ]
          .filter(Boolean)
          .join(" · ");
        if (row.format === "markdown" && current?.format === "markdown")
          get("history-meta").textContent +=
            " · " + comparison(row.content, current.content);
        source.textContent = row.content || "(Empty document)";
        source.scrollTop = 0;
      };
      list.onchange();
      detail.hidden = false;
      recover.disabled = false;
      list.focus();
      recover.onclick = async () => {
        recover.disabled = true;
        list.disabled = true;
        dialog.querySelector("form button").disabled = true;
        dialog.oncancel = (event) => event.preventDefault();
        try {
          await restore(rows[list.selectedIndex]);
          dialog.close();
        } catch (error) {
          status.textContent = error.message;
        } finally {
          dialog.oncancel = null;
          dialog.querySelector("form button").disabled = false;
          list.disabled = recover.disabled = false;
        }
      };
    }
  } catch (error) {
    status.textContent = error.message;
  }
  await closed;
  list.onchange = recover.onclick = null;
  list.replaceChildren();
  source.textContent = get("history-meta").textContent = "";
}
