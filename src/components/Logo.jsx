import { Link } from "react-router-dom";

/**
 * Wandora Tour logo.
 * tone="dark"  → logo with charcoal wordmark (light surfaces)
 * tone="light" → logo with white wordmark (dark surfaces)
 * compact      → bird mark only
 */
export default function Logo({ tone = "dark", className = "", compact = false, imgClassName = "" }) {
  const src = compact
    ? "/brand/wandora-mark.png"
    : tone === "dark"
    ? "/brand/wandora-logo.png"
    : "/brand/wandora-logo-light.png";

  return (
    <Link
      to="/"
      aria-label="Wandora Tour — bosh sahifa"
      className={`group inline-flex shrink-0 items-center ${className}`}
    >
      <img
        src={src}
        alt="Wandora Tour"
        width={compact ? 40 : 140}
        height={40}
        className={
          `${compact ? "h-10 w-10" : "h-[38px] w-auto"} transition duration-300 ${
            compact ? "group-hover:-rotate-3" : "group-hover:opacity-90"
          } ${imgClassName}`
        }
      />
    </Link>
  );
}
