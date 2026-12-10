import { useEffect } from "react";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} — Wandora`
      : "Wandora — Find your next horizon";
  }, [title]);
}
