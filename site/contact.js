const languageButtons = document.querySelectorAll("[data-language]");
const localizedElements = document.querySelectorAll("[data-nl][data-en]");
const nav = document.querySelector("#site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const backToTopBtn = document.querySelector("#back-to-top");
const copyToast = document.querySelector("#copy-toast");
const messageTextarea = document.querySelector("#contact-message");
const charCounter = document.querySelector("#char-counter");
const copyEmailBtn = document.querySelector("#copy-email-btn");

let toastTimer = null;

function showToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add("is-active");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyToast.classList.remove("is-active");
  }, 2200);
}

function copyToClipboard(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg));
  } else {
    const input = document.createElement("input");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
    showToast(successMsg);
  }
}

if (messageTextarea && charCounter) {
  messageTextarea.addEventListener("input", () => {
    const current = messageTextarea.value.length;
    charCounter.textContent = `${current} / 2000`;
  });
}

if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", () => {
    const email = copyEmailBtn.dataset.email || "luka@example.com";
    const language = document.documentElement.lang;
    copyToClipboard(
      email,
      language === "nl" ? "E-mailadres gekopieerd naar klembord!" : "Email copied to clipboard!",
    );
  });
}

function setLanguage(language) {
  const selected = language === "nl" ? "nl" : "en";
  document.documentElement.lang = selected;

  for (const element of localizedElements) {
    element.textContent = element.dataset[selected];
  }

  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === selected));
  }

  const localizedInputs = document.querySelectorAll("input[data-placeholder-nl], textarea[data-placeholder-nl]");
  localizedInputs.forEach((input) => {
    input.placeholder = selected === "nl" ? input.dataset.placeholderNl : input.dataset.placeholderEn;
  });

  if (nav) {
    nav.setAttribute("aria-label", selected === "nl" ? "Hoofdnavigatie" : "Main navigation");
  }

  if (menuToggle) {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute(
      "aria-label",
      selected === "nl"
        ? open ? "Menu sluiten" : "Menu openen"
        : open ? "Close menu" : "Open menu",
    );
  }

  if (backToTopBtn) {
    backToTopBtn.setAttribute(
      "aria-label",
      selected === "nl" ? backToTopBtn.dataset.nlLabel : backToTopBtn.dataset.enLabel,
    );
  }

  try {
    localStorage.setItem("portfolio-language-v2", selected);
  } catch {
    // Language selection remains active for this page view.
  }
}

for (const button of languageButtons) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    setLanguage(document.documentElement.lang);
  });
}

if (nav) {
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
      setLanguage(document.documentElement.lang);
    });
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav && nav.classList.contains("open")) {
    nav.classList.remove("open");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  }
});

if (backToTopBtn) {
  window.addEventListener(
    "scroll",
    () => {
      backToTopBtn.classList.toggle("is-visible", window.scrollY > 300);
    },
    { passive: true },
  );

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Contact form submission - let Netlify handle it natively
const contactForm = document.querySelector('form[name="contact"]');
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const lang = document.documentElement.lang;
    const submittingText = lang === "nl" ? "Versturen…" : "Sending…";

    // Disable button to prevent double-submit
    submitBtn.disabled = true;
    submitBtn.innerHTML = submittingText;

    // Let the form submit naturally to Netlify
    // Netlify will handle the redirect after successful submission
  });
}

// Show success message if redirected back by Netlify after successful submission
(function showNetlifySuccess() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("netlify-success") === "true") {
    const lang = document.documentElement.lang;
    const successMessage = lang === "nl" 
      ? "Bedankt voor je bericht! Ik neem zo snel mogelijk contact met je op."
      : "Thanks for your message! I'll get back to you soon.";
    
    // Create and show success banner
    const banner = document.createElement("div");
    banner.className = "netlify-success-banner";
    banner.setAttribute("role", "alert");
    banner.style.cssText = "background:var(--green);color:#fff;padding:16px 24px;margin-bottom:24px;border-radius:8px;font-weight:500;text-align:center;";
    banner.textContent = successMessage;
    
    const formContainer = contactForm?.parentElement;
    if (formContainer && contactForm) {
      formContainer.insertBefore(banner, contactForm);
    }
    
    // Clear the success parameter from URL
    const newUrl = window.location.pathname;
    window.history.replaceState({}, document.title, newUrl);
  }
})();

document.querySelector("#year").textContent = String(new Date().getFullYear());
let initialLanguage = "en";
try {
  initialLanguage = localStorage.getItem("portfolio-language-v2") || "en";
} catch {
  // English default
}
setLanguage(initialLanguage);
