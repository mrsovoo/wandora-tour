/**
 * Browser client for the Wandora API (server/api.mjs).
 *
 * Relative URLs by default (`/api/...`) so the same build works behind the
 * Vite proxy in dev and on the real domain in production. `VITE_API_URL` is
 * only needed when the API lives on another host.
 */
const RAW_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
// Ba'zi deploy sozlamalarida `VITE_API_URL=/api` bo‘lib qoladi va so‘rovlar
// `/api/api/...` bo‘lib ketadi. Oxiridagi `/api` ni olib tashlaymiz.
const BASE = RAW_BASE === "/api" || RAW_BASE.endsWith("/api") ? RAW_BASE.slice(0, -4) : RAW_BASE;
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL || import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const SESSION_KEY = "wandora:session-id";
const STUDIO_KEY = "wandora:studio-key";
const ADMIN_TOKEN = "wandora:admin-token";

/** Operator videolari API’dan keladi: `/media/reels/...`. */
export function mediaUrl(path) {
  if (!path || typeof path !== "string") return null;
  if (!path.startsWith("/media/") || !MEDIA_BASE) return path;
  return `${MEDIA_BASE}${path}`;
}

export function studioKey() {
  try {
    return localStorage.getItem(STUDIO_KEY) || "";
  } catch {
    return "";
  }
}

export function saveStudioKey(value) {
  try {
    if (value) localStorage.setItem(STUDIO_KEY, value);
    else localStorage.removeItem(STUDIO_KEY);
  } catch {
    /* private mode */
  }
}

/** Admin panel sessiyasi: serverdan olingan imzolangan token. */
export function adminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN) || "";
  } catch {
    return "";
  }
}

export function saveAdminToken(value) {
  try {
    if (value) localStorage.setItem(ADMIN_TOKEN, value);
    else localStorage.removeItem(ADMIN_TOKEN);
  } catch {
    /* private mode */
  }
}

export function clearAdminToken() {
  saveAdminToken("");
}

/** Panel ichidan login/parolni almashtirish (joriy parol talab qilinadi). */
export async function changeAdminCredentials({ login, currentPassword, password }) {
  return call("/admin/credentials", {
    method: "POST",
    body: JSON.stringify({ login, current_password: currentPassword, password }),
  });
}

/** Login/parol serverda tekshiriladi; muvaffaqiyatli bo‘lsa token qaytadi. */
export async function loginAdminRequest(login, password) {
  return call("/admin/login", {
    method: "POST",
    body: JSON.stringify({ login, password }),
  });
}

export function sessionId() {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `s-${crypto.randomUUID?.() || Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "s-anon";
  }
}

async function call(path, options = {}) {
  const key = studioKey();
  const token = adminToken();
  const response = await fetch(`${BASE}/api${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      "x-session-id": sessionId(),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(key ? { "x-studio-key": key } : {}),
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.error || `HTTP ${response.status}`);
    error.status = response.status;
    error.code = data?.error || "request_failed";
    error.payload = data;
    // Token eskirgan yoki bekor qilingan — panelni qayta kirishga qaytaramiz.
    if (response.status === 401 && error.code === "admin_auth_required") {
      clearAdminToken();
      try {
        window.dispatchEvent(new Event("wandora:admin-unauthorized"));
      } catch {
        /* SSR */
      }
    }
    throw error;
  }
  return data;
}

export async function fetchHealth() {
  return call("/health");
}

export async function fetchReels() {
  const data = await call(`/reels?session=${encodeURIComponent(sessionId())}`);
  return data.reels || [];
}

/**
 * Lidlar — admin panel. Ro‘yxat va holat yangilash STUDIO_KEY talab qiladi
 * (`x-studio-key` avtomatik qo‘shiladi).
 */
export async function fetchLeads({ limit = 100, status = "", q = "" } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  return call(`/leads?${params.toString()}`);
}

export async function updateLeadStatus(id, status, owner) {
  return call("/leads/status", {
    method: "POST",
    body: JSON.stringify({ id, status, owner }),
  });
}

export async function removeLead(id) {
  return call("/leads/delete", { method: "POST", body: JSON.stringify({ id }) });
}

/** Sayt formasi yoki tashqi bot uchun public lid yuborish. */
export async function submitLead(payload) {
  return call("/leads", { method: "POST", body: JSON.stringify(payload) });
}

export async function fetchOffers(limit = 30) {
  const data = await call(`/offers?limit=${limit}`);
  return data.offers || [];
}

export async function fetchPosts(limit = 60) {
  const data = await call(`/posts?limit=${limit}`);
  return data.posts || [];
}

export async function setReelLike(id, liked) {
  return call("/like", {
    method: "POST",
    body: JSON.stringify({ id, sessionId: sessionId(), liked }),
  });
}

export async function fetchComments(id) {
  const data = await call(`/comments?id=${encodeURIComponent(id)}`);
  return {
    comments: data.comments || [],
    commentCount: data.commentCount ?? data.comments?.length ?? 0,
  };
}

export async function addComment(id, { name, text }) {
  return call("/comments", {
    method: "POST",
    body: JSON.stringify({ id, name, text, sessionId: sessionId() }),
  });
}

/** Admin: reelsni o‘chirish (klip, layk va izohlar bilan). */
export async function deleteReel(id) {
  return call(`/reel?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** Studio: publish a reel. Counters start at 0 — they come from real actions. */
export async function publishReel(reel) {
  return call("/reels", {
    method: "POST",
    body: JSON.stringify(reel),
  });
}


export async function fetchOperators() {
  return call("/operators");
}

export async function createOperator(operator) {
  return call("/operators", {
    method: "POST",
    body: JSON.stringify(operator),
  });
}

export async function deleteOperator(id) {
  return call(`/operator?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** Admin: tizim holati — baza, bot, Blob va webhook bir joyda. */
export async function fetchAdminStatus() {
  return call("/status");
}

/** Admin: bazani nolga tushirish (terminal kerak emas). */
export async function resetDatabase({ confirm = "RESET", operators = false } = {}) {
  return call("/reset", {
    method: "POST",
    body: JSON.stringify({ confirm, operators }),
  });
}

/** Admin: Telegram webhook’ni shu saytga ulash. */
export async function connectWebhook(url) {
  return call("/connect", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}
