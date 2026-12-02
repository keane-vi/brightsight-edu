import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { copy } from "./copy.js";

gsap.registerPlugin(ScrollTrigger);

let lang = document.documentElement.lang === "en" ? "en" : "th";

function setMetaContent(selector, content) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute("content", content);
}

function apply(next) {
  const strings = copy[next];
  document.documentElement.lang = next;
  document.title = strings.pageTitle;
  setMetaContent('meta[name="description"]', strings.pageDescription);
  setMetaContent('meta[property="og:title"]', strings.pageTitle);
  setMetaContent('meta[property="og:description"]', strings.pageDescription);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = strings[el.dataset.i18n];
    if (value == null) return;
    if (el.tagName === "IMG") el.alt = value;
    else if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.placeholder = value;
    else el.textContent = value;
  });
  document.querySelectorAll("[data-set-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.setLang === next ? "true" : "false");
  });
  const group = document.querySelector(".lang");
  if (group) group.setAttribute("aria-label", strings.langLabel);
  document.querySelector(".site-nav")?.setAttribute("aria-label", strings.navLabel);
}

function setLang(next) {
  if (next === lang || !copy[next]) return;
  lang = next;
  try {
    localStorage.setItem("bse-lang", next);
  } catch (e) {}
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = document.querySelector("main");
  if (reduce || !main) {
    apply(next);
    return;
  }
  let swapped = false;
  const swap = () => {
    if (swapped) return;
    swapped = true;
    main.removeEventListener("transitionend", swap);
    apply(next);
    requestAnimationFrame(() => main.classList.remove("is-fading"));
  };
  main.addEventListener("transitionend", swap);
  main.classList.add("is-fading");
  window.setTimeout(swap, 420);
}

function fieldText(form, name) {
  return (form.elements[name].value || "").trim();
}

function show(el, on) {
  if (!el) return;
  el.hidden = !on;
  if (on) gsap.set(el, { autoAlpha: 1 });
}

async function sendForm(payload) {
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    return { ok: false };
  }

  if (payload.type !== "contact") {
    return { ok: false };
  }

  const subject = `BrightSightEdu message: ${payload.name}`;
  const message = `Name: ${payload.name}\nMessage: ${payload.message}`;

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject,
        message,
        from_name: "BrightSightEdu website",
      }),
    });
    let data = {};
    try {
      data = await response.json();
    } catch (e) {}
    return { ok: data.success === true };
  } catch (e) {
    return { ok: false };
  }
}

function showSendFailure(errorEl) {
  if (!errorEl) return;
  errorEl.textContent = copy[lang].sendFailure;
  show(errorEl, true);
}

document.querySelectorAll("[data-set-lang]").forEach((button) => {
  button.addEventListener("click", () => setLang(button.dataset.setLang));
});

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");

function setMenu(open) {
  if (!header || !menuToggle) return;
  header.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
}

menuToggle?.addEventListener("click", () => {
  setMenu(!header.classList.contains("is-open"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header?.classList.contains("is-open")) {
    setMenu(false);
    menuToggle?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (header?.classList.contains("is-open") && !header.contains(event.target)) setMenu(false);
});

const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
});

const contactForm = document.querySelector("#contact-form");
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = contactForm.querySelector(".form-error");
  const pending = contactForm.querySelector(".form-done");
  const submit = contactForm.querySelector('button[type="submit"]');
  const ready = fieldText(contactForm, "name") && fieldText(contactForm, "message");
  contactForm.querySelectorAll("input, textarea").forEach((input) => {
    if (!input.required) return;
    input.setAttribute("aria-invalid", input.value.trim() ? "false" : "true");
  });
  if (!ready) {
    error.textContent = copy[lang].contactNeed;
    show(error, true);
    show(pending, false);
    return;
  }
  show(error, false);
  if (submit) submit.disabled = true;
  try {
    const result = await sendForm({
      type: "contact",
      name: fieldText(contactForm, "name"),
      message: fieldText(contactForm, "message"),
    });
    if (!result.ok) {
      show(pending, false);
      showSendFailure(error);
      return;
    }
    contactForm.reset();
    contactForm.querySelectorAll("input, textarea").forEach((input) => {
      input.setAttribute("aria-invalid", "false");
    });
    show(pending, true);
  } finally {
    if (submit) submit.disabled = false;
  }
});

// Dated items (data-ends="YYYY-MM-DD") retire themselves after that day ends in Bangkok:
// the hero announcement hides, and an event card flips its status to "completed".
document.querySelectorAll("[data-ends]").forEach((el) => {
  const ends = new Date(`${el.dataset.ends}T23:59:59+07:00`);
  if (Number.isNaN(ends.getTime()) || Date.now() <= ends.getTime()) return;
  if (el.classList.contains("hero-news")) {
    el.hidden = true;
    return;
  }
  el.classList.add("is-past");
  const status = el.querySelector("[data-status]");
  if (status) status.dataset.i18n = "eventStatus";
});

apply(lang);

gsap.utils.toArray("section[id]").forEach((section) => {
  const link = document.querySelector(`.site-nav a[href="#${section.id}"]`);
  if (!link) return;
  ScrollTrigger.create({
    trigger: section,
    start: "top 40%",
    end: "bottom 40%",
    onToggle: (self) => link.classList.toggle("is-current", self.isActive),
  });
});

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".hero-copy > *, .hero-media", {
    autoAlpha: 0,
    y: 20,
    duration: 0.8,
    ease: "power3.out",
    stagger: 0.07,
  });

  const groups = [
    ".story .section-head, .story .prose",
    ".activities .section-head, .bento > *",
    ".purpose-inner",
    ".events .section-head, .feature",
    ".events-sub, .events .event-card",
    ".pair > section",
    ".partner-card",
    ".contact-intro, .sheet",
  ];

  groups.forEach((selector) => {
    const items = gsap.utils.toArray(selector);
    if (!items.length) return;
    gsap.from(items, {
      autoAlpha: 0,
      y: 24,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: items[0], start: "top 88%", once: true },
    });
  });
});

window.addEventListener("load", () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
