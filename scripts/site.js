// Share the existing workspace preference without accessing document storage.
const themeButton = document.getElementById("theme");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "dark" ? "Light theme" : "Dark theme";
  themeButton.setAttribute(
    "aria-label",
    `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
  );
}
let initialTheme = "light";
try {
  initialTheme = localStorage.getItem("silov0-theme") || initialTheme;
} catch {
  /* Optional preference. */
}
applyTheme(initialTheme === "light" ? "light" : "dark");
themeButton.addEventListener("click", () => {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try {
    localStorage.setItem("silov0-theme", theme);
  } catch {
    /* Optional preference. */
  }
});
// Keep useful inbound links to the former long landing page working.
const legacyTargets = {
  "#architecture": "running.html#storage",
  "#cards": "documentation.html#cards",
  "#table": "documentation.html#table",
  "#live-demo": "documentation.html#live-demo",
  "#samples": "documentation.html#live-demo",
  "#case-study": "history.html",
  "#api-reference": "api.html",
};
function followLegacyLink() {
  const path = location.pathname;
  if (
    (path.endsWith("/") ||
      path.endsWith("/index.html") ||
      path.endsWith("/learn.html")) &&
    legacyTargets[location.hash]
  ) {
    location.replace(legacyTargets[location.hash]);
  }
  if (path.endsWith("/learn.html") && location.hash === "#overview")
    location.replace("index.html#overview");
}
window.addEventListener("hashchange", followLegacyLink);
followLegacyLink();

// Keep topic navigation available on small screens without displacing the article.
const topicNavigation = document.querySelector(".docs-navigation");
if (topicNavigation) {
  const narrow = matchMedia("(max-width: 760px)");
  const sizeNavigation = () => {
    topicNavigation.open = !narrow.matches;
  };
  sizeNavigation();
  narrow.addEventListener("change", sizeNavigation);
}

// The FAQ shares the home page, including on direct visits and browser Back.
const faq = document.getElementById("faq");
if (faq) {
  const mainNav = document.querySelector('[aria-label="Main navigation"]');
  const homeLink = mainNav.querySelector('[href="index.html"]');
  const faqLink = mainNav.querySelector('[href="index.html#faq"]');
  const selectSection = () => {
    const readingFAQ = location.hash === "#faq";
    (readingFAQ ? homeLink : faqLink).removeAttribute("aria-current");
    (readingFAQ ? faqLink : homeLink).setAttribute("aria-current", readingFAQ ? "location" : "page");
  };
  selectSection();
  window.addEventListener("hashchange", selectSection);
}

// Wait for the live example and local typefaces before positioning a direct FAQ visit.
if (faq && location.hash === "#faq") {
  addEventListener("load", async () => {
    await document.fonts.ready;
    if (location.hash === "#faq") faq.scrollIntoView();
  }, { once: true });
}
