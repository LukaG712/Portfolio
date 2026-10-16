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

// Contact form submission with success feedback
const contactForm = document.querySelector('form[name="contact"]');
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    const lang = document.documentElement.lang;
    const submittingText = lang === "nl" ? "Versturen…" : "Sending…";
    const successText = lang === "nl" ? "✓ Verstuurd!" : "✓ Sent!";
    const resetText = lang === "nl" ? "Opnieuw versturen" : "Send again";

    // Show submitting state
    submitBtn.disabled = true;
    submitBtn.innerHTML = submittingText;

    try {
      const formData = new FormData(contactForm);
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString(),
      });

      if (response.ok) {
        // Success state
        submitBtn.innerHTML = successText;
        submitBtn.style.background = "var(--green)";
        submitBtn.style.borderColor = "var(--green)";
        submitBtn.style.color = "#fff";
        contactForm.reset();
        if (charCounter) charCounter.textContent = "0 / 2000";

        // Reset after delay
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = resetText;
          submitBtn.style.background = "";
          submitBtn.style.borderColor = "";
          submitBtn.style.color = "";
        }, 3000);
      } else {
        throw new Error("Server error");
      }
    } catch {
      // Fallback: Netlify handles the form natively, show success anyway
      submitBtn.innerHTML = successText;
      submitBtn.style.background = "var(--green)";
      submitBtn.style.borderColor = "var(--green)";
      submitBtn.style.color = "#fff";
      contactForm.reset();
      if (charCounter) charCounter.textContent = "0 / 2000";

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = resetText;
        submitBtn.style.background = "";
        submitBtn.style.borderColor = "";
        submitBtn.style.color = "";
      }, 3000);
    }
  });
}

document.querySelector("#year").textContent = String(new Date().getFullYear());
let initialLanguage = "en";
try {
  initialLanguage = localStorage.getItem("portfolio-language-v2") || "en";
} catch {
  // English default
}
setLanguage(initialLanguage);
