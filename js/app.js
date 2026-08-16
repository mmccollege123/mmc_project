const DEMO_EMAIL = "mmc@example.com";
const DEMO_PASSWORD = "demo1234";
const STORAGE_KEY = "mmc.login.session";

const loginView = document.getElementById("login-view");
const sessionView = document.getElementById("session-view");
const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberInput = document.getElementById("remember");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const formError = document.getElementById("form-error");
const formInfo = document.getElementById("form-info");
const togglePassword = document.getElementById("toggle-password");
const forgotButton = document.getElementById("forgot");
const submitButton = document.getElementById("submit");
const logoutButton = document.getElementById("logout");

function setError(el, message) {
  if (!message) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.hidden = false;
  el.textContent = message;
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function showLogin() {
  loginView.hidden = false;
  sessionView.hidden = true;
}

function showSession(session) {
  document.getElementById("hello").textContent = `Hello, ${session.email.split("@")[0]}`;
  document.getElementById("session-email").textContent = session.email;
  document.getElementById("session-remember").textContent = session.remember ? "Yes" : "No";
  loginView.hidden = true;
  sessionView.hidden = false;
}

function readSession() {
  const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeSession(session) {
  const payload = JSON.stringify(session);
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  const store = session.remember ? localStorage : sessionStorage;
  store.setItem(STORAGE_KEY, payload);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  setError(emailError);
  setError(passwordError);
  setError(formError);
  setError(formInfo);

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  let invalid = false;

  if (!email) {
    setError(emailError, "Enter your email.");
    invalid = true;
  } else if (!validEmail(email)) {
    setError(emailError, "Enter a valid email address.");
    invalid = true;
  }

  if (!password) {
    setError(passwordError, "Enter your password.");
    invalid = true;
  } else if (password.length < 8) {
    setError(passwordError, "Password must be at least 8 characters.");
    invalid = true;
  }

  if (invalid) return;

  submitButton.disabled = true;
  submitButton.textContent = "Signing in…";

  window.setTimeout(() => {
    submitButton.disabled = false;
    submitButton.textContent = "Sign in";

    if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      setError(formError, "Those credentials don’t match the demo account.");
      return;
    }

    const session = {
      email,
      remember: rememberInput.checked,
      signedInAt: new Date().toISOString(),
    };
    writeSession(session);
    showSession(session);
  }, 450);
});

togglePassword.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePassword.textContent = showing ? "Show" : "Hide";
  togglePassword.setAttribute("aria-pressed", String(!showing));
  togglePassword.setAttribute("aria-label", showing ? "Show password" : "Hide password");
});

forgotButton.addEventListener("click", () => {
  setError(formError);
  setError(formInfo, "Password reset isn’t available — this is a front-end demo.");
});

logoutButton.addEventListener("click", () => {
  clearSession();
  form.reset();
  setError(emailError);
  setError(passwordError);
  setError(formError);
  setError(formInfo);
  showLogin();
  emailInput.focus();
});

const existing = readSession();
if (existing?.email) {
  showSession(existing);
}
