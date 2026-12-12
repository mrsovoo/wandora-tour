import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchPosts } from "../lib/reelsApi";
import { seedReviews } from "../data/reviews";

const KEYS = {
  saved: "wandora:saved",
  posts: "wandora:posts",
  channel: "wandora:channel",
  users: "wandora:users",
  session: "wandora:session",
  applications: "wandora:applications",
  reviews: "wandora:reviews",
  admin: "wandora:admin",
  adminCreds: "wandora:admin-creds",
};

const envChannel =
  (import.meta.env.VITE_TELEGRAM_CHANNEL || "").trim() || "@wandoratour";
const defaultChannel = {
  handle:
    envChannel.startsWith("@") || envChannel.startsWith("-")
      ? envChannel
      : `@${envChannel}`,
  title: "Wandora Tour",
  url: `https://t.me/${(envChannel || "@wandoratour").replace(/^@/, "")}`,
};

/** Boshlang‘ich admin hisobi — panel ichida o‘zgartiriladi (Sozlamalar → Admin hisobi). */
export const DEFAULT_ADMIN = {
  login: "demo",
  password: "demo",
  name: "Wandora admin",
};

/** Eski nom — kod boshqa joylarda ham ishlatadi. */
export const DEMO_ADMIN = {
  email: DEFAULT_ADMIN.login,
  password: DEFAULT_ADMIN.password,
  name: DEFAULT_ADMIN.name,
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable — state still works for this session */
  }
}

export function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  // Only strip the country code when the full 12-digit number was pasted —
  // a local number can legitimately start with "998" (99 887 …).
  if (digits.length > 9 && digits.startsWith("998")) digits = digits.slice(3);
  return digits.slice(0, 9);
}

export function formatPhone(value) {
  const d = normalizePhone(value);
  if (!d) return "";
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return `+998 ${parts.join(" ")}`.trim();
}

export function phoneComplete(value) {
  return normalizePhone(value).length === 9;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    const parsed = read(KEYS.saved, []);
    return Array.isArray(parsed) ? parsed : [];
  });
  // Demo postlar yo‘q: kanaldan/botdan tushgan postlar API’dan olinadi,
  // saytda yozilganlari esa lokal saqlanadi.
  const [posts, setPosts] = useState(() => {
    const parsed = read(KEYS.posts, null);
    return Array.isArray(parsed) ? parsed : [];
  });
  const [serverPosts, setServerPosts] = useState([]);
  const [channel, setChannelState] = useState(() => read(KEYS.channel, defaultChannel));

  const [users, setUsers] = useState(() => {
    const parsed = read(KEYS.users, []);
    return Array.isArray(parsed) ? parsed : [];
  });
  const [session, setSession] = useState(() => read(KEYS.session, null));
  const [pending, setPending] = useState(null);
  const [adminSession, setAdminSession] = useState(() => read(KEYS.admin, null));
  const [adminCreds, setAdminCreds] = useState(() => ({
    ...DEFAULT_ADMIN,
    ...read(KEYS.adminCreds, {}),
  }));
  const [applications, setApplications] = useState(() => {
    const parsed = read(KEYS.applications, []);
    return Array.isArray(parsed) ? parsed : [];
  });
  const [reviews, setReviews] = useState(() => {
    const parsed = read(KEYS.reviews, null);
    return Array.isArray(parsed) && parsed.length ? parsed : seedReviews;
  });

  useEffect(() => write(KEYS.saved, saved), [saved]);
  useEffect(() => write(KEYS.posts, posts), [posts]);

  // Telegram kanalidan/botdan tushgan postlar (rasmlar) — API’dan.
  useEffect(() => {
    let alive = true;
    fetchPosts()
      .then((list) => {
        if (alive) setServerPosts(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        /* API yo‘q — lokal postlar bilan davom etamiz */
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => write(KEYS.channel, channel), [channel]);
  useEffect(() => write(KEYS.users, users), [users]);
  useEffect(() => write(KEYS.session, session), [session]);
  useEffect(() => write(KEYS.applications, applications), [applications]);
  useEffect(() => write(KEYS.reviews, reviews), [reviews]);
  useEffect(() => write(KEYS.admin, adminSession), [adminSession]);

  const user = useMemo(
    () => (session ? users.find((item) => item.id === session) || null : null),
    [session, users]
  );

  const newsPosts = useMemo(() => {
    const merged = new Map();
    for (const post of serverPosts) merged.set(post.id, post);
    for (const post of posts) if (!merged.has(post.id)) merged.set(post.id, post);
    return [...merged.values()].sort((a, b) =>
      String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
    );
  }, [serverPosts, posts]);

  const value = useMemo(
    () => ({
      saved,
      count: saved.length,
      isSaved: (id) => saved.includes(id),
      toggleSaved: (id) =>
        setSaved((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
        ),

      posts,
      newsPosts,
      channel,
      setChannel: (next) => setChannelState((current) => ({ ...current, ...next })),
      publishPost: (draft) => {
        const post = {
          ...draft,
          id: `post-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: "site",
        };
        setPosts((current) => [post, ...current]);
        return post.id;
      },
      markChannelSent: (id) =>
        setPosts((current) =>
          current.map((post) => (post.id === id ? { ...post, status: "channel" } : post))
        ),
      removePost: (id) => setPosts((current) => current.filter((post) => post.id !== id)),

      // --- auth -----------------------------------------------------------
      user,
      isAuthed: Boolean(user),
      users,
      pending,
      requestCode: ({ name, email, phone }) => {
        const cleanPhone = normalizePhone(phone);
        const existing = users.find((item) => item.phone === cleanPhone);
        const code = String(Math.floor(100000 + Math.random() * 900000));
        setPending({
          name: existing?.name || name.trim(),
          email: existing?.email || email.trim().toLowerCase(),
          phone: cleanPhone,
          code,
          expires: Date.now() + 5 * 60 * 1000,
          returning: Boolean(existing),
        });
        return { code, returning: Boolean(existing) };
      },
      verifyCode: (input) => {
        if (!pending) return { ok: false, error: "Kod so‘ralmagan. Qaytadan urinib ko‘ring." };
        if (Date.now() > pending.expires) return { ok: false, error: "Kod muddati tugadi." };
        if (String(input).trim() !== pending.code) return { ok: false, error: "Kod xato." };

        const record = {
          id: `user-${Date.now()}`,
          name: pending.name,
          email: pending.email,
          phone: pending.phone,
          verified: true,
          createdAt: new Date().toISOString(),
        };
        setUsers((current) => {
          const exists = current.find((item) => item.phone === record.phone);
          if (exists) {
            return current.map((item) =>
              item.phone === record.phone
                ? { ...item, name: record.name || item.name, email: record.email || item.email, verified: true }
                : item
            );
          }
          return [record, ...current];
        });
        const existing = users.find((item) => item.phone === record.phone);
        setSession(existing?.id || record.id);
        setPending(null);
        return { ok: true };
      },
      logout: () => setSession(null),
      updateProfile: (patch) =>
        setUsers((current) =>
          current.map((item) => (item.id === session ? { ...item, ...patch } : item))
        ),

      // --- admin ----------------------------------------------------------
      admin: adminSession,
      adminLogin: adminCreds.login,
      loginAdmin: (login, password) => {
        const id = String(login || "").trim().toLowerCase();
        const matches =
          id === String(adminCreds.login || "").toLowerCase() ||
          id === String(adminCreds.email || "").toLowerCase();
        if (!id || !matches || password !== adminCreds.password) {
          return { ok: false, error: "Login yoki parol xato." };
        }
        setAdminSession({
          login: adminCreds.login,
          email: adminCreds.login,
          name: adminCreds.name,
        });
        return { ok: true };
      },
      updateAdminCredentials: ({ login, password }) => {
        const nextLogin = String(login || "").trim();
        const nextPassword = String(password || "");
        if (nextLogin.length < 3) {
          return { ok: false, error: "Login kamida 3 ta belgidan iborat bo‘lsin." };
        }
        if (nextPassword && nextPassword.length < 3) {
          return { ok: false, error: "Parol kamida 3 ta belgidan iborat bo‘lsin." };
        }
        const next = {
          ...adminCreds,
          login: nextLogin,
          password: nextPassword || adminCreds.password,
        };
        setAdminCreds(next);
        write(KEYS.adminCreds, next);
        setAdminSession((current) =>
          current ? { ...current, login: next.login, email: next.login } : current
        );
        return { ok: true };
      },
      logoutAdmin: () => setAdminSession(null),

      // --- applications ---------------------------------------------------
      applications,
      createApplication: (draft) => {
        const nextNumber =
          applications.reduce(
            (max, item) => Math.max(max, Number(String(item.id).split("-")[1]) || 0),
            1040
          ) + 1;
        const application = {
          ...draft,
          id: `APP-${nextNumber}`,
          createdAt: new Date().toISOString(),
          status: "new",
          adminNote: "",
          userId: session || null,
        };
        setApplications((current) => [application, ...current]);
        return application;
      },
      updateApplication: (id, patch) =>
        setApplications((current) =>
          current.map((item) => (item.id === id ? { ...item, ...patch } : item))
        ),
      deleteApplication: (id) =>
        setApplications((current) => current.filter((item) => item.id !== id)),

      // --- reviews ---------------------------------------------------------
      reviews,
      addReview: ({ slug, name, rating, text, trip }) => {
        const review = {
          id: `rev-${Date.now()}`,
          slug,
          name: (name || "Mehmon").trim(),
          rating: Math.min(5, Math.max(1, Number(rating) || 5)),
          text: text.trim(),
          trip: trip || "",
          userId: session || null,
          createdAt: new Date().toISOString(),
        };
        setReviews((current) => [review, ...current]);
        return review;
      },
    }),
    [
      saved,
      posts,
      channel,
      users,
      session,
      pending,
      adminSession,
      adminCreds,
      applications,
      reviews,
      user,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
