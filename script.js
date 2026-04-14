const THEME_KEY = "krn_theme";

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }

  const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
  return prefersLight ? "light" : "dark";
}

function initThemeToggle() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  const initial = getPreferredTheme();
  setTheme(initial);

  btn.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current === "light" ? "dark" : "light");
  });
}

function initMobileNav() {
  const btn = document.getElementById("navToggle");
  const nav = document.getElementById("primaryNav");
  if (!btn || !nav) return;

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.classList.toggle("nav-open", open);
    if (reduce && open) nav.style.transition = "none";
  }

  function toggle() {
    setOpen(!nav.classList.contains("is-open"));
  }

  btn.addEventListener("click", toggle);

  nav.addEventListener("click", (e) => {
    const a = e.target?.closest?.("a");
    if (a) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    const t = e.target;
    if (t instanceof Element && !nav.contains(t) && !btn.contains(t)) setOpen(false);
  });
}

function initYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  if (!form || !note) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    note.textContent = "Success! Your message has been submitted. Khushi will get back to you soon.";
    form.reset();
  });
}

function initActiveNav() {
  const allNavLinks = Array.from(document.querySelectorAll(".nav-link"));
  if (allNavLinks.length === 0) return;

  const sectionLinks = allNavLinks.filter((a) => a.dataset.section);
  const pageLinks = allNavLinks.filter((a) => a.dataset.page);

  function setActiveBy(predicate) {
    for (const a of allNavLinks) {
      const active = predicate(a);
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  }

  const path = (window.location.pathname || "").toLowerCase();
  const isAboutPage = path.endsWith("/about.html") || path.endsWith("\\about.html") || path.endsWith("about.html");
  const isProjectsPage =
    path.endsWith("/projects.html") || path.endsWith("\\projects.html") || path.endsWith("projects.html");
  const isContactPage =
    path.endsWith("/contact.html") || path.endsWith("\\contact.html") || path.endsWith("contact.html");

  if (isAboutPage) {
    setActiveBy((a) => a.dataset.page === "about");
    return;
  }
  if (isProjectsPage) {
    setActiveBy((a) => a.dataset.page === "projects");
    return;
  }
  if (isContactPage) {
    setActiveBy((a) => a.dataset.page === "contact");
    return;
  }

  if (sectionLinks.length === 0) return;
  const byId = new Map(sectionLinks.map((a) => [a.dataset.section, a]));

  const sectionIds = ["home", "about", "projects", "contact"];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  const setSectionActive = (id) => setActiveBy((a) => a.dataset.section === id);
  setSectionActive("home");

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];
        if (!visible) return;
        const id = visible.target.id;
        if (byId.has(id)) setSectionActive(id);
      },
      { root: null, rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    for (const s of sections) obs.observe(s);
  }

  for (const a of sectionLinks) {
    a.addEventListener("click", () => {
      const id = a.dataset.section;
      if (id) setSectionActive(id);
    });
  }
}

function initRevealOnLoad() {
  const items = Array.from(document.querySelectorAll(".js-reveal"));
  if (items.length === 0) return;

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduce) {
    for (const el of items) el.classList.add("is-visible");
    return;
  }

  requestAnimationFrame(() => {
    items.forEach((el, i) => {
      window.setTimeout(() => el.classList.add("is-visible"), 80 + i * 90);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileNav();
  initActiveNav();
  initRevealOnLoad();
  initYear();
  initContactForm();
});
