import { Link } from "react-router-dom";
import { ArrowRight, Facebook, Instagram, Mail, Send, Youtube } from "lucide-react";
import Logo from "./Logo";
import { useState } from "react";
import { company, legalLines } from "../data/company";

const columns = [
  {
    title: "Kashf etish",
    links: [
      { label: "Barcha yo‘nalishlar", to: "/tours" },
      { label: "Tayyor safarlar", to: "/tours" },
      { label: "Yangi takliflar", to: "/tours" },
      { label: "Saqlanganlar", to: "/wishlist" },
      { label: "Sayohatchilar", to: "/travelers" },
    ],
  },
  {
    title: "Kompaniya",
    links: [
      { label: "Bizning hikoya", to: "/about" },
      { label: "Mahalliy gidlar", to: "/about#gidlar" },
      { label: "Karyera", to: "/about#karyera" },
      { label: "Yangiliklar", to: "/news" },
    ],
  },
  {
    title: "Yordam",
    links: [
      { label: "Yordam markazi", to: "/yordam" },
      { label: "Bron shartlari", to: "/yordam#bron" },
      { label: "Sayohat sug‘urtasi", to: "/yordam#sugurta" },
      { label: "Bog‘lanish", to: "/boglanish" },
    ],
  },
];

const socials = [
  { id: "telegram", href: company.telegramChannel, icon: Send, label: "Telegram" },
  { id: "instagram", href: company.instagram, icon: Instagram, label: "Instagram" },
  { id: "youtube", href: company.youtube, icon: Youtube, label: "YouTube" },
  { id: "facebook", href: company.facebook, icon: Facebook, label: "Facebook" },
].filter((item) => Boolean(item.href));

export default function DesktopFooter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const legal = legalLines();

  return (
    <footer className="mt-24 hidden bg-ink text-white lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pb-10 pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-[380px]">
            <Logo tone="light" />
            <p className="mt-5 text-[13.5px] leading-relaxed text-white/55">
              Aylanib o‘tishga arziydigan joylarga kichik guruhlarda sayohat.
              Biz shoshilmasdan rejalashtiramiz — mahalliy gidlar, uzoqroq
              qo‘nimlar, kamroq avtobus.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <a
                href={company.telegramChannel}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11.5px] font-semibold text-ink transition hover:bg-brand hover:text-white"
              >
                <Send size={14} /> {company.telegramChannelHandle}
              </a>
              {company.email && (
                <a
                  href={`mailto:${company.email}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[11.5px] font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
                >
                  <Mail size={14} /> Pochta
                </a>
              )}
            </div>

            <div className="mt-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                Yakshanba otkritkasi
              </p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!email.trim()) return;
                  setSent(true);
                  setEmail("");
                }}
                className="mt-3 flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] pl-5 pr-1.5 transition focus-within:border-white/35"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="email@misol.uz"
                  className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] text-white outline-none placeholder:text-white/35"
                  aria-label="Email manzil"
                />
                <button
                  type="submit"
                  aria-label="Obuna bo‘lish"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:bg-brand hover:text-white"
                >
                  <ArrowRight size={16} />
                </button>
              </form>
              <p className="mt-2 h-4 text-[11px] text-brand-300">
                {sent ? "Ro‘yxatdasiz — yakshanbada ko‘rishguncha." : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                  {column.title}
                </p>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-[13px] text-white/70 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-6 text-[11.5px] text-white/40 md:flex-row md:items-center">
          <div>
            <p>
              © 2026 {company.legalName || company.name}. Shoshilmas sayohatchilar uchun.
            </p>
            {legal.length > 0 && (
              <p className="mt-1 text-[10.5px] text-white/30">{legal.join(" · ")}</p>
            )}
          </div>
          <div className="flex items-center gap-5 md:ml-auto">
            <Link to="/maxfiylik" className="transition hover:text-white">
              Maxfiylik
            </Link>
            <Link to="/shartlar" className="transition hover:text-white">
              Shartlar
            </Link>
            <Link to="/boglanish" className="transition hover:text-white">
              Aloqa
            </Link>
            <div className="flex items-center gap-2">
              {socials.map(({ id, href, icon: Icon, label }) => (
                <a
                  key={id}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  title={label}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-white/30 hover:text-white"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
