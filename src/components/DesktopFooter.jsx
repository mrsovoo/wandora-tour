import { Link } from "react-router-dom";
import { ArrowRight, Instagram, Youtube, Facebook, Twitter } from "lucide-react";
import Logo from "./Logo";
import { useState } from "react";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "All destinations", to: "/tours" },
      { label: "Small group tours", to: "/tours" },
      { label: "Slow travel", to: "/tours" },
      { label: "Wishlist", to: "/wishlist" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our story", to: "/#about" },
      { label: "Local guides", to: "/#about" },
      { label: "Careers", to: "/#about" },
      { label: "Journal", to: "/#about" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", to: "/profile" },
      { label: "Booking terms", to: "/profile" },
      { label: "Travel insurance", to: "/profile" },
      { label: "Contact us", to: "/profile" },
    ],
  },
];

export default function DesktopFooter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <footer className="mt-24 hidden bg-ink text-white lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pb-10 pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-[380px]">
            <Logo tone="light" />
            <p className="mt-5 text-[13.5px] leading-relaxed text-white/55">
              Curated small-group journeys to the places worth the detour. We plan the
              slow way — local guides, longer stays, fewer buses.
            </p>
            <div className="mt-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                The Sunday postcard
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
                  placeholder="you@email.com"
                  className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] text-white outline-none placeholder:text-white/35"
                  aria-label="Email address"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:bg-accent"
                >
                  <ArrowRight size={16} />
                </button>
              </form>
              <p className="mt-2 h-4 text-[11px] text-accent">
                {sent ? "You are on the list — see you Sunday." : ""}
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
          <p>© 2026 Wandora Travel. Built for slow travellers.</p>
          <div className="flex items-center gap-5 md:ml-auto">
            <a href="#" className="transition hover:text-white">
              Privacy
            </a>
            <a href="#" className="transition hover:text-white">
              Terms
            </a>
            <div className="flex items-center gap-2">
              {[Instagram, Youtube, Facebook, Twitter].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  aria-label="Social link"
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
