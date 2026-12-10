import { Link } from "react-router-dom";

export default function Logo({ tone = "dark", className = "", compact = false }) {
  const dark = tone === "dark";
  return (
    <Link
      to="/"
      aria-label="Wandora — bosh sahifa"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span
        className={`relative grid h-9 w-9 place-items-center overflow-hidden rounded-[12px] transition group-hover:rotate-[-6deg] ${
          dark ? "bg-ink text-white" : "bg-white text-ink"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" aria-hidden="true">
          <path
            d="M12 2.4c3.1 3.2 4.7 6.3 4.7 9.4 0 3.4-2 6.2-4.7 9.8-2.7-3.6-4.7-6.4-4.7-9.8 0-3.1 1.6-6.2 4.7-9.4Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="12" cy="11.6" r="1.9" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span
          className={`text-[19px] font-extrabold lowercase leading-none tracking-[-0.05em] ${
            dark ? "text-ink" : "text-white"
          }`}
        >
          wandora
          <span className="text-[#9bbf3a]">.</span>
        </span>
      )}
    </Link>
  );
}
