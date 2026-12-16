import { Mail, Phone, Send } from "lucide-react";
import { company } from "../data/company";

const ICONS = { telegram: Send, phone: Phone, email: Mail };

/**
 * Tezkor aloqa: Telegram doim bor (bu asosiy kanal), telefon/pochta esa
 * `src/data/company.js` da to‘ldirilganda paydo bo‘ladi.
 */
export default function QuickContact({ className = "", tone = "light", compact = false, context = "" }) {
  const text = encodeURIComponent(
    context ? `Assalomu alaykum! Saytda «${context}» bo‘yicha savolim bor.` : "Assalomu alaykum! Sayt orqali yozyapman."
  );
  const botHref = company.telegramBot ? `${company.telegramBot}?text=${text}` : company.telegramChannel;

  const items = [
    { id: "telegram", label: compact ? "Telegram" : "Telegram’da so‘rash", href: botHref, icon: Send },
  ];
  if (company.phone) {
    items.push({
      id: "phone",
      label: compact ? "Qo‘ng‘iroq" : "Qo‘ng‘iroq qilish",
      href: `tel:${company.phone.replace(/[^\d+]/g, "")}`,
      icon: Phone,
    });
  }
  if (company.email) {
    items.push({
      id: "email",
      label: compact ? "Pochta" : "Pochta orqali",
      href: `mailto:${company.email}`,
      icon: Mail,
    });
  }

  const base =
    tone === "dark"
      ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
      : "border-ink/15 bg-white text-ink hover:border-ink/40";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ id, label, href, icon: Icon }, index) => (
        <a
          key={id}
          href={href}
          target={id === "telegram" ? "_blank" : undefined}
          rel={id === "telegram" ? "noreferrer" : undefined}
          className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[12px] font-semibold transition ${
            index === 0
              ? tone === "dark"
                ? "border-transparent bg-white text-ink hover:bg-brand hover:text-white"
                : "border-transparent bg-ink text-white hover:bg-ink-soft"
              : base
          }`}
        >
          <Icon size={15} strokeWidth={1.9} />
          {label}
        </a>
      ))}
    </div>
  );
}
