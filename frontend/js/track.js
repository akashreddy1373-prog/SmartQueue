document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("trackForm");
  if (!form) return;
  let timer = null, activeToken = "";
  const statusClass = status => ({ waiting:"status-waiting", serving:"status-serving", completed:"status-completed", "no-show":"status-noshow" }[String(status || "").toLowerCase()] || "status-waiting");
  async function load(token) {
    try {
      const data = await SQ.track(token);
      document.getElementById("trackEmpty").classList.add("hidden");
      document.getElementById("trackResult").classList.remove("hidden");
      document.getElementById("trackToken").textContent = data.token || token;
      const status = data.status || "Waiting", badge = document.getElementById("trackStatus");
      badge.textContent = status; badge.className = `status-pill ${statusClass(status)}`;
      const ahead = Number(data.people_ahead ?? Math.max(0, Number(data.position || 1) - 1));
      document.getElementById("peopleAhead").textContent = ahead;
      document.getElementById("estimatedWait").innerHTML = data.estimated_wait != null ? `${SQ.escape(data.estimated_wait)}<em> min</em>` : "—";
      document.getElementById("positionLabel").textContent = data.position != null ? `Position ${data.position}` : `People ahead: ${ahead}`;
      const total = Math.max(1, Number(data.total_waiting || data.queue_size || ahead + 1));
      document.getElementById("progressBar").style.width = `${Math.min(100, Math.max(5, ((total - ahead) / total) * 100))}%`;
      document.getElementById("currentServing").textContent = data.current_serving || "—";
      SQ.message("trackMessage", `Last updated ${new Date().toLocaleTimeString()}`, "info");
    } catch (error) {
      document.getElementById("trackResult").classList.add("hidden");
      document.getElementById("trackEmpty").classList.remove("hidden");
      SQ.message("trackMessage", error.message);
    }
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    activeToken = document.getElementById("tokenInput").value.trim();
    if (!activeToken) return;
    if (timer) clearInterval(timer);
    await load(activeToken);
    timer = setInterval(() => load(activeToken), 10000);
  });
  const initial = new URLSearchParams(location.search).get("token");
  if (initial) { document.getElementById("tokenInput").value = initial; form.requestSubmit(); }
  window.addEventListener("beforeunload", () => timer && clearInterval(timer));
});