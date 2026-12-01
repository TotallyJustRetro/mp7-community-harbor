(() => {
  const $auth = (selector, root = document) => root.querySelector(selector);
  const modal = $auth("#modalBackdrop");
  const title = $auth("#modalTitle");
  const icon = $auth("#modalIcon");
  const content = $auth("#modalContent");
  const modalActions = $auth("#modalActions");
  const signInButton = $auth("#signInBtn");
  const backend = () => window.MP7HarborBackend;
  let currentUser = null;
  let busy = false;

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function redirectUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    return url.toString();
  }

  function setView(viewTitle, viewIcon, markup) {
    title.textContent = viewTitle;
    icon.textContent = viewIcon;
    content.innerHTML = markup;
    modal.hidden = false;
    modalActions.hidden = true;
    const firstField = content.querySelector("input:not([type=hidden]), textarea");
    if (firstField) firstField.focus();
  }

  function updateHeader() {
    if (!signInButton) return;
    signInButton.textContent = currentUser ? "My Account" : "Sign in";
    signInButton.setAttribute("aria-label", currentUser ? "Open your account" : "Sign in");
  }

  function showSetup() {
    setView("Accounts are almost aboard", "⚓",
      '<div class="auth-intro">' +
      '<p>The account screens are ready, but this site is not connected to a Supabase project yet. No passwords or account details are being collected.</p>' +
      '<div class="auth-note"><strong>Next setup step</strong><span>Follow the Supabase setup guide in the repository, run the profile-table SQL, and add the project public URL and publishable key to <code>supabase-config.js</code>.</span></div>' +
      '<p class="auth-small">Only the public publishable key belongs in the website. Never add a service-role key, database password, or SMTP secret to this repository.</p>' +
      '<a class="btn btn-coral auth-full-button" href="https://github.com/TotallyJustRetro/mp7-community-harbor/blob/main/docs/SUPABASE-AUTH-SETUP.md" target="_blank" rel="noopener noreferrer">Open setup guide ↗</a></div>');
  }

  function showWelcome() {
    if (!backend()?.isConfigured()) return showSetup();
    setView("Welcome aboard!", "✦",
      '<div class="auth-intro"><p>Sign in to your Harbor account or create a creator profile. New accounts must verify their email address.</p></div>' +
      '<div class="auth-choice"><button class="btn btn-coral auth-full-button" type="button" data-auth-view="signup">Create an account</button>' +
      '<button class="btn btn-outline-dark auth-full-button" type="button" data-auth-view="login">Sign in</button></div>' +
      '<p class="auth-small">Your email stays private. Your username, display name, and bio are public profile information.</p>');
  }

  function showSignUp() {
    setView("Create your Harbor account", "⚓",
      '<form class="auth-form" data-auth-form="signup">' +
      '<label>Username <input name="username" autocomplete="username" minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" required placeholder="e.g. StarboardBuilder"><small>3–20 letters, numbers, or underscores. This will be public.</small></label>' +
      '<label>Display name <input name="display_name" maxlength="24" required placeholder="What should the crew call you?"></label>' +
      '<label>Email address <input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label>' +
      '<label>Password <input name="password" type="password" autocomplete="new-password" minlength="10" required placeholder="At least 10 characters"></label>' +
      '<label>Confirm password <input name="confirm_password" type="password" autocomplete="new-password" minlength="10" required placeholder="Enter it again"></label>' +
      '<label class="auth-check"><input name="guidelines" type="checkbox" required><span>I agree to follow the <a href="community-guidelines.html" target="_blank" rel="noopener noreferrer">Community Guidelines</a>.</span></label>' +
      '<p class="auth-small">This is currently for controlled testing, not a public launch. The privacy page is still a draft and must be finalized before opening registration broadly.</p>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Create account</button></form>' +
      '<p class="auth-switch">Already have an account? <button type="button" data-auth-view="login">Sign in</button></p>');
  }

  function showLogin() {
    setView("Welcome back!", "★",
      '<form class="auth-form" data-auth-form="login">' +
      '<label>Email address <input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>' +
      '<label>Password <input name="password" type="password" autocomplete="current-password" required placeholder="Your password"></label>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Sign in</button></form>' +
      '<div class="auth-links"><button type="button" data-auth-view="forgot">Forgot password?</button><button type="button" data-auth-view="signup">Create an account</button></div>');
  }

  function showForgotPassword() {
    setView("Reset your password", "✉",
      '<form class="auth-form" data-auth-form="forgot"><p>Enter the email address for your account. A secure reset link will be sent if the address can receive mail.</p>' +
      '<label>Email address <input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Send reset link</button></form>' +
      '<p class="auth-switch"><button type="button" data-auth-view="login">Back to sign in</button></p>');
  }

  function showPasswordRecovery() {
    setView("Choose a new password", "🔐",
      '<form class="auth-form" data-auth-form="new-password">' +
      '<label>New password <input name="password" type="password" autocomplete="new-password" minlength="10" required></label>' +
      '<label>Confirm new password <input name="confirm_password" type="password" autocomplete="new-password" minlength="10" required></label>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Save new password</button></form>');
  }

  async function showAccount(user = currentUser) {
    if (!user) return showWelcome();
    const client = backend().getClient();
    const result = await client.from("profiles")
      .select("username, display_name, bio, created_at")
      .eq("id", user.id)
      .maybeSingle();
    if (result.error) throw result.error;

    const profile = result.data || {};
    const fallbackName = user.user_metadata?.display_name || user.user_metadata?.username || "Harbor creator";
    const username = profile.username || user.user_metadata?.username || "";
    const displayName = profile.display_name || fallbackName;
    const bio = profile.bio || "";

    setView("Your Harbor account", "⚓",
      '<div class="account-summary"><div class="account-avatar" aria-hidden="true">' +
      escapeHtml(displayName.trim().charAt(0).toUpperCase() || "H") +
      '</div><div><strong>' + escapeHtml(displayName) + '</strong><span>@' + escapeHtml(username || "profile-pending") + '</span></div></div>' +
      '<div class="auth-private-email"><span>Signed in as</span><strong>' + escapeHtml(user.email || "Email unavailable") + '</strong></div>' +
      '<form class="auth-form" data-auth-form="profile">' +
      '<label>Username <input name="username" minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" required value="' + escapeHtml(username) + '"><small>Public · 3–20 letters, numbers, or underscores</small></label>' +
      '<label>Display name <input name="display_name" maxlength="24" required value="' + escapeHtml(displayName) + '"></label>' +
      '<label>Bio <textarea name="bio" maxlength="160" rows="3" placeholder="A little about what you create…">' + escapeHtml(bio) + '</textarea><small>Public · up to 160 characters</small></label>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Save profile</button></form>' +
      '<div class="auth-links"><button type="button" data-auth-view="change-password">Change password</button><button type="button" data-auth-action="signout">Sign out</button></div>' +
      '<p class="auth-small">Your email and account credentials are not shown on your public creator profile.</p>');
  }

  function showChangePassword() {
    setView("Change your password", "🔐",
      '<form class="auth-form" data-auth-form="change-password">' +
      '<label>New password <input name="password" type="password" autocomplete="new-password" minlength="10" required></label>' +
      '<label>Confirm new password <input name="confirm_password" type="password" autocomplete="new-password" minlength="10" required></label>' +
      '<p class="auth-feedback" role="status" aria-live="polite"></p>' +
      '<button class="btn btn-coral auth-full-button" type="submit">Update password</button></form>' +
      '<p class="auth-switch"><button type="button" data-auth-view="account">Back to account</button></p>');
  }

  function setFeedback(form, message, kind = "error") {
    const target = form.querySelector(".auth-feedback");
    if (target) {
      target.textContent = message;
      target.dataset.kind = kind;
    }
  }

  function friendlyError(error) {
    const message = String(error?.message || "Something went wrong. Please try again.");
    if (/invalid login credentials/i.test(message)) return "That email and password combination was not recognized.";
    if (/email not confirmed/i.test(message)) return "Please verify your email using the link we sent before signing in.";
    if (/duplicate key|profiles_username_lower_key|username/i.test(message) && /duplicate|unique|already|constraint/i.test(message)) return "That username is already in use. Please choose another one.";
    if (/password should be at least|weak password|password.*characters/i.test(message)) return "Choose a stronger password with at least 10 characters.";
    if (/rate limit|too many requests/i.test(message)) return "Too many attempts. Please wait a little before trying again.";
    return message;
  }

  function setBusy(form, value) {
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    if (value) {
      button.disabled = true;
      button.dataset.originalLabel = button.textContent;
      button.textContent = "Please wait…";
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalLabel || "Submit";
    }
  }

  function formValue(form, name) {
    return String(new FormData(form).get(name) || "").trim();
  }

  async function handleSubmit(form) {
    if (busy) return;
    const action = form.dataset.authForm;
    const client = backend().getClient();
    busy = true;
    setBusy(form, true);

    try {
      if (action === "signup") {
        const username = formValue(form, "username").toLowerCase();
        const displayName = formValue(form, "display_name");
        const email = formValue(form, "email").toLowerCase();
        const password = String(new FormData(form).get("password") || "");
        const confirmation = String(new FormData(form).get("confirm_password") || "");
        if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Use 3–20 letters, numbers, or underscores for your username.");
        if (!displayName || displayName.length > 24) throw new Error("Your display name must be between 1 and 24 characters.");
        if (password.length < 10) throw new Error("Choose a password with at least 10 characters.");
        if (password !== confirmation) throw new Error("The passwords do not match.");
        if (!formValue(form, "guidelines")) throw new Error("Please agree to follow the Community Guidelines.");
        const result = await client.auth.signUp({
          email,
          password,
          options: { data: { username, display_name: displayName }, emailRedirectTo: redirectUrl() }
        });
        if (result.error) throw result.error;
        if (result.data.session) {
          currentUser = result.data.user;
          updateHeader();
          await showAccount(result.data.user);
        } else {
          setView("Check your email!", "✉",
            '<div class="auth-intro"><p>Your registration request was received. Open the verification email and follow its link to confirm your address before signing in.</p>' +
            '<p class="auth-small">For privacy, this message does not reveal whether an address was already registered.</p>' +
            '<button class="btn btn-coral auth-full-button" type="button" data-auth-view="login">Continue to sign in</button></div>');
        }
      } else if (action === "login") {
        const result = await client.auth.signInWithPassword({
          email: formValue(form, "email").toLowerCase(),
          password: String(new FormData(form).get("password") || "")
        });
        if (result.error) throw result.error;
        currentUser = result.data.user;
        updateHeader();
        await showAccount(result.data.user);
      } else if (action === "forgot") {
        const result = await client.auth.resetPasswordForEmail(formValue(form, "email").toLowerCase(), {
          redirectTo: redirectUrl()
        });
        if (result.error) throw result.error;
        setView("Check your inbox", "✉",
          '<div class="auth-intro"><p>If that address is registered, a password-reset link will arrive by email. Open it on this device to choose a new password.</p></div>' +
          '<button class="btn btn-coral auth-full-button" type="button" data-auth-view="login">Back to sign in</button>');
      } else if (action === "new-password" || action === "change-password") {
        const password = String(new FormData(form).get("password") || "");
        const confirmation = String(new FormData(form).get("confirm_password") || "");
        if (password.length < 10) throw new Error("Choose a password with at least 10 characters.");
        if (password !== confirmation) throw new Error("The passwords do not match.");
        const result = await client.auth.updateUser({ password });
        if (result.error) throw result.error;
        if (action === "new-password") {
          setView("Password updated", "✓",
            '<div class="auth-intro"><p>Your password has been changed. You can now continue using your Harbor account.</p></div>' +
            '<button class="btn btn-coral auth-full-button" type="button" data-auth-view="account">Continue</button>');
        } else {
          setView("Password updated", "✓",
            '<div class="auth-intro"><p>Your new password has been saved.</p></div>' +
            '<button class="btn btn-coral auth-full-button" type="button" data-auth-view="account">Back to account</button>');
        }
      } else if (action === "profile") {
        const username = formValue(form, "username").toLowerCase();
        const displayName = formValue(form, "display_name");
        const bio = formValue(form, "bio");
        if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Use 3–20 letters, numbers, or underscores for your username.");
        if (!displayName || displayName.length > 24) throw new Error("Your display name must be between 1 and 24 characters.");
        if (bio.length > 160) throw new Error("Your bio must be 160 characters or fewer.");
        const result = await client.from("profiles").update({
          username, display_name: displayName, bio
        }).eq("id", currentUser.id);
        if (result.error) throw result.error;
        await showAccount(currentUser);
      }
    } catch (error) {
      setFeedback(form, friendlyError(error));
    } finally {
      busy = false;
      if (form.isConnected) setBusy(form, false);
    }
  }

  content.addEventListener("submit", event => {
    const form = event.target.closest("form[data-auth-form]");
    if (!form) return;
    event.preventDefault();
    handleSubmit(form);
  });

  content.addEventListener("click", async event => {
    const viewButton = event.target.closest("[data-auth-view]");
    if (viewButton) {
      const view = viewButton.dataset.authView;
      if (view === "signup") showSignUp();
      else if (view === "login") showLogin();
      else if (view === "forgot") showForgotPassword();
      else if (view === "change-password") showChangePassword();
      else if (view === "account") {
        try { await showAccount(); }
        catch (error) { setView("Account unavailable", "⚠", "<p>" + escapeHtml(friendlyError(error)) + "</p>"); }
      }
      return;
    }

    if (event.target.closest('[data-auth-action="signout"]')) {
      try {
        const result = await backend().getClient().auth.signOut();
        if (result.error) throw result.error;
        currentUser = null;
        updateHeader();
        showWelcome();
      } catch (error) {
        setView("Could not sign out", "⚠", "<p>" + escapeHtml(friendlyError(error)) + "</p>");
      }
    }
  });

  if (signInButton) {
    signInButton.addEventListener("click", async () => {
      if (!backend()?.isConfigured()) return showSetup();
      if (!currentUser) return showWelcome();
      try {
        window.dispatchEvent(new CustomEvent("harbor:open-social"));
      } catch (error) {
        setView("Account unavailable", "⚠",
          "<p>" + escapeHtml(friendlyError(error)) + "</p>" +
          '<button class="btn btn-coral auth-full-button" type="button" data-auth-action="signout">Sign out</button>');
      }
    });
  }

  window.addEventListener("harbor:account-settings", () => {
    if (!currentUser) return showWelcome();
    showAccount().catch(error => setView("Account unavailable", "⚠", "<p>" + escapeHtml(friendlyError(error)) + "</p>"));
  });

  const closeButton = $auth("#modalClose");
  if (closeButton) closeButton.addEventListener("click", () => { modal.hidden = true; modalActions.hidden = false; });
  const okayButton = $auth("#modalOkay");
  if (okayButton) okayButton.addEventListener("click", () => { modal.hidden = true; modalActions.hidden = false; });

  function initAuth() {
    const api = backend();
    if (!api?.isConfigured()) {
      updateHeader();
      return;
    }
    let client;
    try { client = api.getClient(); }
    catch (error) { console.warn("Harbor auth could not start:", error.message); return; }

    client.auth.getSession().then(result => {
      if (result.error) console.warn("Harbor session check failed:", result.error.message);
      currentUser = result.data?.session?.user || null;
      updateHeader();
    }).catch(error => console.warn("Harbor session check failed:", error.message));

    client.auth.onAuthStateChange((event, session) => {
      currentUser = session?.user || null;
      updateHeader();
      if (event === "PASSWORD_RECOVERY") showPasswordRecovery();
    });
  }

  updateHeader();
  initAuth();
})();