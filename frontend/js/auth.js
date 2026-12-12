document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    if (SQ.signedIn()) {
      const role = SQ.role(); location.replace(role === "admin" ? "admin.html" : "staff.html"); return;
    }
    loginForm.addEventListener("submit", async e => {
      e.preventDefault();
      const button = document.getElementById("loginButton");
      SQ.message("loginMessage", "");
      SQ.setBusy(button, true, "Signing in…");
      try {
        const result = await SQ.login({ email: document.getElementById("email").value.trim(), password: document.getElementById("password").value });
        SQ.saveSession(result);
        const role = SQ.role();
        if (!["staff", "admin"].includes(role)) throw new Error("Your account does not have staff or administrator access.");
        location.replace(role === "admin" ? "admin.html" : "staff.html");
      } catch (error) { SQ.clearSession(); SQ.message("loginMessage", error.message); }
      finally { SQ.setBusy(button, false); }
    });
  }
  const logout = document.getElementById("logoutButton");
  if (logout) logout.addEventListener("click", () => { SQ.clearSession(); location.replace("login.html"); });
  const protectedPage = document.body.classList.contains("app-body");
  if (protectedPage) {
    if (!SQ.signedIn()) { location.replace("login.html"); return; }
    const role = SQ.role();
    if (location.pathname.endsWith("admin.html") && role !== "admin") { location.replace("staff.html"); return; }
    const user = JSON.parse(localStorage.getItem("smartqueue_user") || "{}");
    const name = user.name || user.full_name || (role === "admin" ? "Administrator" : "Staff");
    const label = document.getElementById("userLabel"), avatar = document.getElementById("userAvatar");
    if (label) label.textContent = name;
    if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
  }
});