import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, Send, Youtube } from "lucide-react";
import Logo from "./Logo";
import { company, legalLines } from "../data/company";

const links = [
  { label: "Yo‘nalishlar", to: "/tours" },
  { label: "Yangiliklar", to: "/news" },
  { label: "Biz haqimizda", to: "/about" },
  { label: "Yordam", to: "/yordam" },
  { label: "Bog‘lanish", to: "/boglanish" },
  { label: "Maxfiylik", to: "/maxfiylik" },
  { label: "Shartlar", to: "/shartlar" },
];

const socials = [
  { id: "telegram", href: company.telegramChannel, icon: Send, label: "Telegram" },
  { id: "instagram", href: company.instagram, icon: Instagram, label: "Instagram" },
  { id: "youtube", href: company.youtube, icon: Youtube, label: "YouTube" },
  { id: "facebook", href: company.facebook, icon: Facebook, label: "Facebook" },
].filter((item) => Boolean(item.href));

/**
 * Mobil footer — pastdagi tab bar’dan yuqorida, sahifa oxirida.
 * Havolalar haqiqiy sahifalarga olib boradi (bo‘sh `href="#"` yo‘q).
 */
export default function MobileFooter() {
  const legal = legalLines();

  return (
    <footer className="mt-12 bg-ink px-5 pb-28 pt-9 text-white lg:hidden">
      <div className="mx-auto w-full max-w-[480px] sm:max-w-[640px] md:max-w-[760px]">
        <Logo tone="light" />
        <p className="mt-3 max-w-[320px] text-[11.5px] leading-relaxed text-white/50">
          Kichik guruhlarda, mahalliy gidlar bilan shoshilmas sayohat.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-y-2.5">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-[12px] font-medium text-white/70">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <a
            href={company.telegramChannel}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[11px] font-semibold text-ink"
          >
            <Send size={13} /> {company.telegramChannelHandle}
          </a>
          {company.email && (
            <a
              href={`mailto:${company.email}`}
              aria-label="Pochta"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70"
            >
              <Mail size={14} />
            </a>
          )}
          {socials
            .filter((item) => item.id !== "telegram")
            .map(({ id, href, icon: Icon, label }) => (
              <a
                key={id}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70"
              >
                <Icon size={14} />
              </a>
            ))}
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-[10.5px] text-white/35">
          <p>
            © 2026 {company.legalName || company.name}
          </p>
          {legal.length > 0 && <p className="mt-1">{legal.join(" · ")}</p>}
        </div>
      </div>
    </footer>
  );
}
