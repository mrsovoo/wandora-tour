import { useCallback, useEffect, useRef, useState } from "react";
import { reels as demoReels } from "../data/reels";
import { fetchHealth, fetchReels, mediaUrl } from "../lib/reelsApi";

/**
 * Reels source: Neon when DATABASE_URL is configured on the API, demo data
 * otherwise. The demo layer keeps the first-run experience alive; as soon as
 * the database answers, every count comes from real rows (new reels start at 0).
 */
function normalize(item) {
  return {
    ...item,
    image: mediaUrl(item.image),
    video: mediaUrl(item.video),
  };
}

export default function useReels() {
  const [state, setState] = useState({
    items: demoReels,
    source: "demo", // "neon" | "demo" | "offline"
    loading: true,
    error: "",
  });
  const alive = useRef(true);

  const load = useCallback(async () => {
    try {
      const health = await fetchHealth();
      if (!alive.current) return;
      if (health.database !== "neon" || health.connected === false) {
        setState({
          items: demoReels,
          source: health.database === "down" ? "offline" : "demo",
          loading: false,
          error: health.database === "down" ? "database_unreachable" : "",
        });
        return;
      }
      const items = (await fetchReels()).map(normalize);
      if (!alive.current) return;
      setState({ items, source: "neon", loading: false, error: "" });
    } catch (error) {
      if (!alive.current) return;
      setState({
        items: demoReels,
        source: "offline",
        loading: false,
        error: error?.code || "offline",
      });
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  return { ...state, reload: load };
}
