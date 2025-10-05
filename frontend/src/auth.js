// Lightweight auth helper used by the frontend Login page.
// This project uses a simple session-based login endpoint at /api/login/ (see backend).

const TOKEN_KEY = "finance_erp_token"; // we store a small session flag when logged in
  function getCookie(name) {
    const matches = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()\[\]\\/\+^])/g, '\\$1') + '=([^;]*)'));
    return matches ? decodeURIComponent(matches[1]) : undefined;
  }

async function postJSONWithCredentials(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", 'X-CSRFToken': getCookie('csrftoken') },
    credentials: "include", // important for session cookies
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    let msg = text || res.statusText || "Request failed";
    try {
      const data = JSON.parse(text);
      msg = data.detail || data.error || JSON.stringify(data);
    } catch (e) {
      // ignore JSON parse
    }
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json().catch(() => null);
}

const auth = {
  // Use the session-based login endpoint provided by the backend
  async login({ username, password }) {
    try {
      const data = await postJSONWithCredentials("/api/login/", { username, password });
      // store a simple flag to indicate authentication
      localStorage.setItem(username, JSON.stringify(username));
      localStorage.setItem(TOKEN_KEY, JSON.stringify({ session: true }));
      return data;
    } catch (err) {
      throw err;
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    // Call backend logout so session is cleared server-side
    try {
      fetch("/api/logout/", { method: "POST",
        headers: { "Content-Type": "application/json", 'X-CSRFToken': getCookie('csrftoken') }, credentials: "include" });
    } catch (e) {
      // ignore
    }
  },

  getToken() {
    // For session-based auth we don't have a token; return null
    return null;
  },

  isAuthenticated() {

    return !!localStorage.getItem(TOKEN_KEY);
  },

  authHeader() {
    // No bearer token used for session-based auth
    return {};
  },
};

export default auth;
