document.addEventListener("DOMContentLoaded", () => {
  const body = document.getElementById("staffQueueBody");
  if (!body) return;
  let servingToken = null;
  const safe = v => SQ.escape(v ?? "—");
  function render(data) {
    const list = SQ.listFrom(data), stats = SQ.statsFrom(data);
    document.getElementById("waitingCount").textContent = stats.waiting;
    document.getElementById("servingToken").textContent = stats.current;
    document.getElementById("completedCount").textContent = stats.completed;
    document.getElementById("totalCount").textContent = stats.total;
    const current = list.find(x => String(x.status).toLowerCase() === "serving");
    servingToken = current?.token || current?.token_number || (stats.current !== "—" ? stats.current : null);
    document.getElementById("currentTokenLarge").textContent = servingToken || "—";
    document.getElementById("currentVisitorName").textContent = current?.name || "No visitor called";
    document.getElementById("completeButton").disabled = !servingToken;
    document.getElementById("noShowButton").disabled = !servingToken;
    const waiting = list.filter(x => ["waiting","queued","pending"].includes(String(x.status || "").toLowerCase()));
    body.innerHTML = waiting.length ? waiting.map(v => {
      const token = v.token || v.token_number, priority = String(v.priority || "regular").toLowerCase();
      return `<tr><td><span class="token-cell">${safe(token)}</span><div class="visitor-cell"><b>${safe(v.name)}</b></div></td><td>${safe(v.service)}</td><td><span class="priority-tag priority-${safe(priority)}">${safe(priority)}</span></td><td><span class="table-status">Waiting</span></td><td><button class="table-action call-one" data-token="${safe(token)}">Call</button></td></tr>`;
    }).join("") : '<tr><td colspan="5" class="table-empty">No visitors are waiting right now.</td></tr>';
    body.querySelectorAll(".call-one").forEach(btn => btn.addEventListener("click", async () => {
      try { await SQ.updateStatus(btn.dataset.token, "Serving"); await refresh(); SQ.message("staffMessage", `${btn.dataset.token} is now being served.`, "success"); }
      catch (e) { SQ.message("staffMessage", e.message); }
    }));
  }
  async function refresh() { try { render(await SQ.getQueue()); } catch (e) { SQ.message("staffMessage", e.message); } }
  document.getElementById("refreshQueue").addEventListener("click", refresh);
  document.getElementById("callNextButton").addEventListener("click", async e => {
    const button = e.currentTarget; SQ.setBusy(button, true, "Calling…");
    try { const result = await SQ.callNext(document.getElementById("serviceFilter").value); await refresh(); SQ.message("staffMessage", result.message || `${result.token || "Next visitor"} called.`, "success"); }
    catch (err) { SQ.message("staffMessage", err.message); } finally { SQ.setBusy(button, false); }
  });
  async function updateCurrent(status) {
    if (!servingToken) return;
    try { const token = servingToken; await SQ.updateStatus(token, status); await refresh(); SQ.message("staffMessage", `${token} marked ${status.toLowerCase()}.`, "success"); }
    catch (e) { SQ.message("staffMessage", e.message); }
  }
  document.getElementById("completeButton").addEventListener("click", () => updateCurrent("Completed"));
  document.getElementById("noShowButton").addEventListener("click", () => updateCurrent("No-show"));
  refresh(); setInterval(refresh, 10000);
});