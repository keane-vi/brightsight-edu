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

  let subject;
  let message;
  if (payload.type === "volunteer") {
    subject = `BrightSightEdu volunteer: ${payload.name}`;
    const lines = [`Name: ${payload.name}`, `School: ${payload.school}`, `Reach: ${payload.reach}`];
    if (payload.why) lines.push(`Why: ${payload.why}`);
    message = lines.join("\n");
  } else if (payload.type === "contact") {
    subject = `BrightSightEdu message: ${payload.name}`;
    message = `Name: ${payload.name}\nMessage: ${payload.message}`;
  } else {
    return { ok: false };
  }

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

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
});

const volunteerForm = document.querySelector("#volunteer-form");
volunteerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = volunteerForm.querySelector(".form-error");
  const submit = volunteerForm.querySelector('button[type="submit"]');
  const ready = fieldText(volunteerForm, "name") && fieldText(volunteerForm, "school") && fieldText(volunteerForm, "reach");
  volunteerForm.querySelectorAll("input").forEach((input) => {
    if (!input.required) return;
    input.setAttribute("aria-invalid", input.value.trim() ? "false" : "true");
  });
  if (!ready) {
    error.textContent = copy[lang].formError;
    show(error, true);
    return;
  }
  show(error, false);
  if (submit) submit.disabled = true;
  try {
    const result = await sendForm({
      type: "volunteer",
      name: fieldText(volunteerForm, "name"),
      school: fieldText(volunteerForm, "school"),
      reach: fieldText(volunteerForm, "reach"),
      why: fieldText(volunteerForm, "why"),
    });
    if (!result.ok) {
      showSendFailure(error);
      return;
    }
    volunteerForm.hidden = true;
    show(document.querySelector("#volunteer .form-done"), true);
  } finally {
    if (submit) submit.disabled = false;
  }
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

document.querySelectorAll(".pegs").forEach((pegs) => {
  pegs.append(document.createElement("span"));
});

function leavesHeroVisible(section) {
  if (section.id === "story") return true;
  if (section.querySelector("h1")) return true;
  if (section.querySelector("[data-i18n='glanceTitle']")) return true;
  return false;
}

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  gsap.utils.toArray("section").forEach((section) => {
    if (leavesHeroVisible(section)) return;
    const rect = section.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    gsap.from(section, {
      autoAlpha: 0,
      y: 28,
      duration: 0.75,
      ease: "power2.out",
      immediateRender: !onScreen,
      scrollTrigger: {
        trigger: section,
        start: "top 86%",
        once: true,
        toggleActions: "play none none none",
      },
    });
  });
});

window.addEventListener("load", () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
