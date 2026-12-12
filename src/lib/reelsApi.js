/**
 * Browser client for the Wandora API (server/api.mjs).
 *
 * Relative URLs by default (`/api/...`) so the same build works behind the
 * Vite proxy in dev and on the real domain in production. `VITE_API_URL` is
 * only needed when the API lives on another host.
 */
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const SESSION_KEY = "wandora:session-id";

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
  const response = await fetch(`${BASE}/api${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      "x-session-id": sessionId(),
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

export async function setReelLike(id, liked) {
  return call(`/reels/${encodeURIComponent(id)}/like`, {
    method: "POST",
    body: JSON.stringify({ sessionId: sessionId(), liked }),
  });
}

export async function fetchComments(id) {
  const data = await call(`/reels/${encodeURIComponent(id)}/comments`);
  return {
    comments: data.comments || [],
    commentCount: data.commentCount ?? data.comments?.length ?? 0,
  };
}

export async function addComment(id, { name, text }) {
  return call(`/reels/${encodeURIComponent(id)}/comments`, {
    method: "POST",
    body: JSON.stringify({ name, text, sessionId: sessionId() }),
  });
}

/** Studio: publish a reel. Counters start at 0 — they come from real actions. */
export async function publishReel(reel) {
  return call("/reels", {
    method: "POST",
    body: JSON.stringify(reel),
  });
}
