import { useEffect } from "react";

const BRAND = "Wandora Tour";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${BRAND} — ${title}` : BRAND;
  }, [title]);
}
