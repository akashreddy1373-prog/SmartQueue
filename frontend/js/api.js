/* Central API client. Keep every backend URL in this file. */
(() => {
  const base = (window.SMARTQUEUE_API_BASE || "http://127.0.0.1:8000/api").replace(/\/$/, "");
  const tokenKey = "smartqueue_access_token";
  const roleKey = "smartqueue_user_role";
  const getToken = () => localStorage.getItem(tokenKey);
  async function request(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
    let response;
    try {
      response = await fetch(`${base}${path}`, { ...options, headers });
    } catch (error) {
      throw new Error("Cannot connect to SmartQueue server. Check that the backend is running.");
    }
    const raw = await response.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { detail: raw || "Unexpected server response" }; }
    if (!response.ok) {
      const detail = data.detail || data.message || data.error || `Request failed (${response.status})`;
      throw new Error(Array.isArray(detail) ? detail.map(x => x.msg).join(", ") : String(detail));
    }
    return data;
  }
  const query = (params = {}) => {
    const clean = Object.entries(params).filter(([,v]) => v !== "" && v != null);
    return clean.length ? `?${new URLSearchParams(clean)}` : "";
  };
  window.SQ = {
    base, request,
    getQueue: params => request(`/queue${query(params)}`),
    register: body => request("/register", { method: "POST", body: JSON.stringify(body) }),
    track: token => request(`/track/${encodeURIComponent(token)}`),
    callNext: service => request("/call-next", { method: "POST", body: JSON.stringify({ service }) }),
    updateStatus: (token, status) => request(`/status/${encodeURIComponent(token)}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    login: body => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    me: () => request("/auth/me"),
    reset: () => request("/admin/reset", { method: "POST", body: JSON.stringify({}) }),
    saveSession(user) {
      const access = user.access_token || user.token;
      if (access) localStorage.setItem(tokenKey, access);
      const role = (user.user?.role || user.role || "staff").toLowerCase();
      localStorage.setItem(roleKey, role);
      localStorage.setItem("smartqueue_user", JSON.stringify(user.user || user));
    },
    clearSession() { [tokenKey, roleKey, "smartqueue_user"].forEach(k => localStorage.removeItem(k)); },
    role: () => (localStorage.getItem(roleKey) || "").toLowerCase(),
    signedIn: () => Boolean(getToken()),
    escape: value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])),
    message(id, text, kind = "error") {
      const el = document.getElementById(id); if (!el) return;
      el.textContent = text || ""; el.style.color = kind === "success" ? "#168463" : kind === "info" ? "#71809a" : "#d34f5c";
    },
    setBusy(button, busy, label) {
      if (!button) return;
      if (busy) { button.dataset.oldText = button.innerHTML; button.disabled = true; button.textContent = label || "Please wait…"; }
      else { button.disabled = false; if (button.dataset.oldText) button.innerHTML = button.dataset.oldText; }
    },
    listFrom(data) { return Array.isArray(data) ? data : (data.queue || data.visitors || data.items || data.data || []); },
    statsFrom(data) {
      const list = this.listFrom(data);
      const status = s => list.filter(x => String(x.status || "").toLowerCase() === s).length;
      return {
        total: data.total_count ?? data.total ?? list.length,
        waiting: data.waiting_count ?? data.waiting ?? status("waiting"),
        completed: data.completed_count ?? data.completed ?? status("completed"),
        noShow: data.no_show_count ?? data.no_show ?? status("no-show"),
        current: data.current_serving || list.find(x => String(x.status).toLowerCase() === "serving")?.token || "—"
      };
    }
  };
})();