document.addEventListener("DOMContentLoaded", () => {
  const body = document.getElementById("adminQueueBody");
  if (!body) return;
  const safe = v => SQ.escape(v ?? "—");
  async function refresh() {
    try {
      const data = await SQ.getQueue(), list = SQ.listFrom(data), stats = SQ.statsFrom(data);
      document.getElementById("adminTotal").textContent = stats.total;
      document.getElementById("adminWaiting").textContent = stats.waiting;
      document.getElementById("adminCompleted").textContent = stats.completed;
      document.getElementById("adminNoShow").textContent = stats.noShow;
      body.innerHTML = list.length ? list.map(v => {
        const status = String(v.status || "waiting"), cls = status.toLowerCase().replace(/\s/g,"-");
        return `<tr><td class="token-cell">${safe(v.token || v.token_number)}</td><td>${safe(v.name)}</td><td>${safe(v.service)}</td><td><span class="priority-tag priority-${safe(String(v.priority || "regular").toLowerCase())}">${safe(v.priority || "regular")}</span></td><td><span class="table-status ${safe(cls)}">${safe(status)}</span></td></tr>`;
      }).join("") : '<tr><td colspan="5" class="table-empty">No queue records found.</td></tr>';
      document.getElementById("lastUpdated").textContent = `Updated ${new Date().toLocaleTimeString()}`;
      SQ.message("adminMessage", "");
    } catch (e) { SQ.message("adminMessage", e.message); }
  }
  document.getElementById("adminRefresh").addEventListener("click", refresh);
  document.getElementById("resetQueueButton").addEventListener("click", async e => {
    if (!confirm("Reset the demo queue? This action may permanently delete current queue records.")) return;
    const button = e.currentTarget; SQ.setBusy(button, true, "Resetting…");
    try { const result = await SQ.reset(); SQ.message("adminMessage", result.message || "Demo queue reset successfully.", "success"); await refresh(); }
    catch (err) { SQ.message("adminMessage", err.message); } finally { SQ.setBusy(button, false); }
  });
  refresh(); setInterval(refresh, 15000);
});