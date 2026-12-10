import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "wandora:saved";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* storage might be unavailable — wishlist still works for this session */
    }
  }, [saved]);

  const value = useMemo(
    () => ({
      saved,
      count: saved.length,
      isSaved: (id) => saved.includes(id),
      toggleSaved: (id) =>
        setSaved((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
        ),
    }),
    [saved]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
