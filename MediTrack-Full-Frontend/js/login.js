const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = passwordInput.value;
  const message = document.getElementById("loginMessage");

  if (!email || !password) {
    message.textContent = "Please enter both email and password.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = "Please enter a valid email address.";
    return;
  }

  // Frontend demo only. Replace this with the backend team's authentication API.
  const user = { email, name: email.split("@")[0].replace(/[._-]/g, " ") };
  localStorage.setItem("meditrackDemoUser", JSON.stringify(user));
  window.location.href = "index.html";
});
