import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.NEXT_PUBLIC_STORAGE_SUPABASE_URL
  || import.meta.env.NEXT_PUBLIC_SUPABASE_URL
  || import.meta.env.SUPABASE_URL;
const supabaseKey = import.meta.env.NEXT_PUBLIC_STORAGE_SUPABASE_PUBLISHABLE_KEY
  || import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || import.meta.env.VITE_SUPABASE_ANON_KEY;
const status = document.querySelector("[data-auth-status]");
const form = document.querySelector("[data-auth-form]");
const sessionPanel = document.querySelector("[data-auth-session]");
const setupMessage = document.querySelector("[data-auth-setup]");
const callbackPanel = document.querySelector("[data-auth-callback]");

const showStatus = (message, state = "") => {
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state;
};

if (!supabaseUrl || !supabaseKey) {
  if (form) form.hidden = true;
  if (setupMessage) setupMessage.hidden = false;
  showStatus(callbackPanel ? "Sign-in is not configured for this site yet." : "");
} else {
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: "pkce",
      persistSession: true
    }
  });

  const renderSession = (session) => {
    if (form) form.hidden = Boolean(session);
    if (sessionPanel) sessionPanel.hidden = !session;
    const email = document.querySelector("[data-auth-email]");
    if (email) email.textContent = session?.user?.email ?? "";
  };

  if (callbackPanel) {
    const code = new URL(window.location.href).searchParams.get("code");
    if (!code) {
      showStatus("This sign-in link is missing its verification code. Request a new link and try again.", "error");
    } else {
      void (async () => {
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            showStatus("We couldn’t verify that link. Request a new sign-in link and try again.", "error");
            return;
          }
          window.location.replace(new URL("../../account/", window.location.href).toString());
        } catch {
          showStatus("We couldn’t verify that link. Request a new sign-in link and try again.", "error");
        }
      })();
    }
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const emailInput = form.querySelector('input[name="email"]');
      const submitButton = form.querySelector('button[type="submit"]');
      const email = emailInput.value.trim();
      submitButton.disabled = true;
      showStatus("Sending your sign-in link…");

      try {
        const emailRedirectTo = new URL("../auth/callback/", window.location.href).toString();
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo, shouldCreateUser: true }
        });
        if (error) {
          showStatus("We couldn’t send a sign-in link. Check the email address and try again.", "error");
          return;
        }
        showStatus("Check your inbox for a one-time sign-in link. You can close this page after opening it.");
      } catch {
        showStatus("We couldn’t send a sign-in link. Check your connection and try again.", "error");
      } finally {
        submitButton.disabled = false;
      }
    });
  }

  const signOutButton = document.querySelector("[data-auth-sign-out]");
  signOutButton?.addEventListener("click", async () => {
    signOutButton.disabled = true;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showStatus("We couldn’t sign you out. Please try again.", "error");
        return;
      }
      renderSession(null);
      showStatus("You’re signed out.");
    } catch {
      showStatus("We couldn’t sign you out. Check your connection and try again.", "error");
    } finally {
      signOutButton.disabled = false;
    }
  });

  void supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      showStatus("We couldn’t check your sign-in status. Reload the page to try again.", "error");
      return;
    }
    renderSession(data.session);
  }).catch(() => {
    showStatus("We couldn’t check your sign-in status. Reload the page to try again.", "error");
  });
}