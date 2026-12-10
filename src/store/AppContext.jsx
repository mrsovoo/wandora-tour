import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { seedPosts } from "../data/news";

const STORAGE_KEY = "wandora:saved";
const POSTS_KEY = "wandora:posts";
const CHANNEL_KEY = "wandora:channel";

const defaultChannel = { handle: "@wandoratour", title: "Wandora Tour" };

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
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

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    const parsed = read(STORAGE_KEY, []);
    return Array.isArray(parsed) ? parsed : [];
  });
  const [posts, setPosts] = useState(() => {
    const parsed = read(POSTS_KEY, null);
    return Array.isArray(parsed) && parsed.length ? parsed : seedPosts;
  });
  const [channel, setChannelState] = useState(() => read(CHANNEL_KEY, defaultChannel));

  useEffect(() => write(STORAGE_KEY, saved), [saved]);
  useEffect(() => write(POSTS_KEY, posts), [posts]);
  useEffect(() => write(CHANNEL_KEY, channel), [channel]);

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
    }),
    [saved, posts, channel]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
