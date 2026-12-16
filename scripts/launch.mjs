// An explicit format link opens the picker. Creation still requires confirmation.
import { FORMATS } from "./workspace/model.mjs";
export function requestedFormat(page = window) {
  const url = new URL(page.location.href);
  const format = url.searchParams.get("new");
  if (!FORMATS.includes(format)) return null;
  url.searchParams.delete("new");
  page.history.replaceState(page.history.state, "", url);
  return format;
}
