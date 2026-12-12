document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  if (!form) return;
  const button = document.getElementById("registerButton");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const service = document.getElementById("service").value;
    const priority = document.getElementById("priority").value;
    if (name.length < 2) return SQ.message("registerMessage", "Please enter a valid name.");
    SQ.message("registerMessage", "");
    SQ.setBusy(button, true, "Creating token…");
    try {
      const result = await SQ.register({ name, phone: phone || null, service, priority });
      const token = result.token || result.token_number || result.visitor?.token;
      if (!token) throw new Error("The server response did not include a token. Check the registration API response.");
      document.getElementById("resultToken").textContent = token;
      document.getElementById("resultPosition").textContent = result.position ?? "—";
      document.getElementById("resultWait").textContent = result.estimated_wait != null ? `${result.estimated_wait} min` : "—";
      const link = document.getElementById("trackResultLink");
      link.href = `track.html?token=${encodeURIComponent(token)}`;
      document.getElementById("tokenResult").classList.remove("hidden");
      form.classList.add("hidden");
      SQ.message("registerMessage", "Your token was created successfully.", "success");
    } catch (error) { SQ.message("registerMessage", error.message); }
    finally { SQ.setBusy(button, false); }
  });
});