const topics = document.querySelector(".topics");
const compact = matchMedia("(max-width: 850px)");
function sizeTopics() {
  topics.open = !compact.matches;
}
sizeTopics();
compact.addEventListener("change", sizeTopics);

const query = document.querySelector("#query");
if (query) {
  const entries = [...document.querySelectorAll(".entry")];
  const corpus = JSON.parse(document.querySelector("#corpus").textContent);
  const search = document.querySelector(".search");
  search.hidden = false;
  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    entries.forEach((entry, i) => {
      const text = (entry.innerText + " " + corpus[i]).toLowerCase();
      entry.hidden = !terms.every((term) => text.includes(term));
      if (!entry.hidden) count++;
    });
    search.querySelector("p").textContent = !terms[0]
      ? ""
      : count
        ? count + (count === 1 ? " result" : " results")
        : "No matches. Try a shorter phrase or clear the search.";
  }
  query.oninput = filter;
  window.addEventListener("pageshow", filter);
}
const links = [...document.querySelectorAll('.rail a[href^="#"]')];
if (links.length) {
  const sections = [...document.querySelectorAll("article h2")];
  function track() {
    let active = sections.findLastIndex(
      (h) => h.getBoundingClientRect().top <= 140,
    );
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
      active = sections.length - 1;
    links.forEach((link, i) =>
      i === active
        ? link.setAttribute("aria-current", "location")
        : link.removeAttribute("aria-current"),
    );
  }
  window.addEventListener("scroll", track, { passive: true });
  track();
}
const download = document.querySelector(".source");
if (download) {
  const text = JSON.parse(document.querySelector("#markdown").textContent);
  download.href = URL.createObjectURL(
    new Blob([text], { type: "text/markdown" }),
  );
  download.hidden = false;
}
