import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

/** Ichki sahifalar uchun umumiy karkas (mobil va desktop bir xil o‘lchamda). */
export default function PageShell({ title, pageTitle, eyebrow, lead, children, back = true }) {
  usePageTitle(pageTitle || title);

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto w-full max-w-[480px] px-5 pb-24 pt-[max(26px,env(safe-area-inset-top))] sm:max-w-[640px] md:max-w-[760px] lg:max-w-[1040px] lg:px-8 lg:pb-28 lg:pt-12">
        {back && (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-mute transition hover:text-ink"
          >
            ← Bosh sahifa
          </Link>
        )}

        <header className="mt-5">
          {eyebrow && (
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              — {eyebrow}
            </p>
          )}
          <h1 className="mt-2 text-[30px] font-bold leading-[1.05] tracking-[-0.045em] lg:text-[44px]">
            {title}
          </h1>
          {lead && (
            <p className="mt-3 max-w-[620px] text-[13px] leading-relaxed text-ink-mute lg:text-[14px]">
              {lead}
            </p>
          )}
        </header>

        <div className="mt-8 space-y-4 lg:mt-10 lg:space-y-5">{children}</div>
      </div>
    </div>
  );
}

/** Karta: sarlavha + kontent. */
export function Section({ title, hint, children, className = "", id }) {
  return (
    <section
      id={id}
      className={`scroll-mt-28 rounded-[26px] border border-black/[0.06] bg-white p-5 lg:p-7 ${className}`}
    >
      {title && (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-bold tracking-[-0.03em] lg:text-[18px]">{title}</h2>
          {hint && <span className="text-[11px] text-ink-mute">{hint}</span>}
        </div>
      )}
      <div className={`${title ? "mt-3.5" : ""} space-y-3`}>{children}</div>
    </section>
  );
}

/** Uzun matn bloki. */
export function Prose({ children }) {
  return (
    <div className="space-y-3 text-[12.5px] leading-[1.75] text-ink-soft lg:text-[13.5px]">
      {children}
    </div>
  );
}

/** Savol-javob akkordeoni. */
export function FaqList({ items }) {
  return (
    <div className="divide-y divide-black/[0.06]">
      {items.map((item) => (
        <details key={item.q} className="group py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12.5px] font-semibold lg:text-[13.5px]">
            {item.q}
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-ink/15 text-[13px] leading-none text-ink-mute transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-2 max-w-[680px] text-[12px] leading-[1.7] text-ink-mute lg:text-[12.5px]">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}
