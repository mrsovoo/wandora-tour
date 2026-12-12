import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  MessageSquare,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Headphones,
  Heart,
  LogOut,
  MapPin,
  PenLine,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import SmartImage from "../components/SmartImage";
import usePageTitle from "../hooks/usePageTitle";
import { money } from "../data/travel";
import { formatPhone, useApp } from "../store/AppContext";

const APP_STATUS = {
  new: {
    label: "Yangi",
    chip: "bg-amber-50 text-amber-700 ring-amber-200/70",
    note: "Admin 24 soat ichida qo‘ng‘iroq qilib tasdiqlaydi.",
    icon: Clock3,
  },
  contacted: {
    label: "Aloqada",
    chip: "bg-brand-50 text-brand-700 ring-brand-200/70",
    note: "Admin siz bilan bog‘landi — kelishuv davom etmoqda.",
    icon: Headphones,
  },
  confirmed: {
    label: "Tasdiqlangan",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    note: "Joy band qilindi. To‘lov havolasi SMS orqali yuboriladi.",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Bekor qilingan",
    chip: "bg-black/[0.05] text-ink-mute ring-black/10",
    note: "Ariza bekor qilingan. Yangi sana tanlashingiz mumkin.",
    icon: Clock3,
  },
};

const uzbekMonths = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

function shortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${uzbekMonths[date.getMonth()]} ${date.getFullYear()}`;
}

function initials(name) {
  return (
    String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?"
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-[12.5px] font-semibold">{label}</span>
        <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink-mute">
          {description}
        </span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-brand" : "bg-ink/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function TripPlanCard({ application, reviewCount }) {
  if (!application) return null;
  const href = application.slug ? `/destinations/${application.slug}` : "/tours";
  return (
    <Link
      to={href}
      className="group mt-3 flex items-center gap-3 rounded-[20px] border border-brand/15 bg-brand-50/70 p-3.5 transition hover:border-brand/30"
    >
      <SmartImage
        src={application.image}
        alt={application.tripTitle}
        className="h-[54px] w-[54px] shrink-0 rounded-[14px]"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-brand-700">
          Keyingi safar
        </p>
        <p className="mt-0.5 truncate text-[13px] font-bold tracking-[-0.02em]">
          {application.tripTitle}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-ink-mute">
          <span>{application.date}</span>
          <span className="text-ink/20">·</span>
          <span>{application.guests} kishi</span>
          {reviewCount > 0 && (
            <>
              <span className="text-ink/20">·</span>
              <span className="inline-flex items-center gap-0.5">
                <MessageSquare size={9} /> {reviewCount} izoh
              </span>
            </>
          )}
        </p>
      </div>
      <ArrowUpRight
        size={15}
        className="shrink-0 text-brand-700 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-[19px] font-extrabold tracking-[-0.03em]">{value}</p>
      <p className="mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink-mute">
        {label}
      </p>
    </div>
  );
}

function ApplicationCard({ item }) {
  const meta = APP_STATUS[item.status] || APP_STATUS.new;
  const Icon = meta.icon;
  return (
    <article className="overflow-hidden rounded-[22px] border border-black/[0.05] bg-white shadow-sm">
      <div className="flex items-center gap-3 p-3.5">
        <SmartImage
          src={item.image}
          alt={item.tripTitle}
          className="h-[58px] w-[58px] shrink-0 rounded-[14px]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 ${meta.chip}`}
            >
              {meta.label}
            </span>
            <span className="text-[9.5px] font-semibold text-ink-mute">{item.id}</span>
          </div>
          <h3 className="mt-1 truncate text-[13px] font-bold tracking-[-0.02em]">{item.tripTitle}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-ink-mute">
            <span className="flex items-center gap-1">
              <CalendarDays size={10} /> {item.date}
            </span>
            <span className="flex items-center gap-1">
              <Users size={10} /> {item.guests} kishi
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={10} /> {item.destination}
            </span>
          </p>
        </div>
        <span className="shrink-0 text-[13px] font-bold">{money(item.total)}</span>
      </div>
      <div className="flex items-start gap-2 border-t border-dashed border-black/[0.08] bg-shell/60 px-3.5 py-2.5 text-[10.5px] leading-relaxed text-ink-soft">
        <Icon size={13} className="mt-0.5 shrink-0 text-brand" />
        <span className="flex-1">{meta.note}</span>
        <span className="shrink-0 text-[9px] text-ink-mute">{shortDate(item.createdAt)}</span>
      </div>
    </article>
  );
}

function GuestCard({ mobile }) {
  return (
    <section
      className={`relative overflow-hidden rounded-[28px] bg-ink text-white ${
        mobile ? "p-5" : "grid gap-8 p-8 lg:grid-cols-[1.15fr_1fr]"
      }`}
    >
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em]">
          <Sparkles size={11} /> Hisobingiz
        </span>
        <h2
          className={`mt-3 font-bold leading-[1.08] tracking-[-0.04em] ${
            mobile ? "text-[22px]" : "text-[30px]"
          }`}
        >
          Hisobingizga kiring — arizalaringiz bir joyda.
        </h2>
        <p className="mt-2 max-w-[360px] text-[11.5px] leading-relaxed text-white/65">
          Ism, email va tasdiqlangan telefon raqami kifoya. Admin arizani ko‘rib, o‘zi qo‘ng‘iroq
          qiladi.
        </p>
        <Link
          to="/kirish"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[12px] font-bold text-ink transition hover:bg-brand-50"
        >
          Kirish yoki ro‘yxatdan o‘tish <ArrowRight size={14} />
        </Link>
      </div>

      <ul className={`relative space-y-2.5 ${mobile ? "mt-5" : "self-center"}`}>
        {[
          "Barcha arizalar tarixi va holati",
          "Telefon raqami kod bilan tasdiqlanadi",
          "Saqlangan turlar va marshrutlar",
        ].map((item) => (
          <li key={item} className="flex items-start gap-2 text-[11.5px] text-white/80">
            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand">
              <CheckCircle2 size={10} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function SupportCard() {
  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.05] bg-white">
      <a href="mailto:hello@wandoratour.uz" className="flex items-center gap-3 px-5 py-4">
        <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
          <Headphones size={16} className="text-ink-soft" />
        </span>
        <div>
          <p className="text-[12px] font-semibold">Yordam va qo‘llab-quvvatlash</p>
          <p className="text-[10.5px] text-ink-mute">hello@wandoratour.uz</p>
        </div>
        <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
      </a>
      <div className="flex items-center gap-3 border-t border-black/[0.06] px-5 py-4">
        <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
          <ShieldCheck size={16} className="text-ink-soft" />
        </span>
        <div>
          <p className="text-[12px] font-semibold">Xavfsiz ariza</p>
          <p className="text-[10.5px] text-ink-mute">To‘lov faqat admin tasdiqlagach olinadi</p>
        </div>
      </div>
    </div>
  );
}

function StudioLink() {
  return (
    <Link
      to="/studio"
      className="flex items-center gap-3 rounded-[22px] bg-ink p-4 text-white"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand">
        <PenLine size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-bold">Kontent studiyasi</span>
        <span className="block text-[10px] text-white/55">
          Post yozing — sayt va Telegram kanalga chiqadi
        </span>
      </span>
      <Send size={15} className="shrink-0 text-white/70" />
    </Link>
  );
}

export default function Profile() {
  usePageTitle("Kabinet");
  const { user, logout, count, applications, reviews } = useApp();
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [slowMode, setSlowMode] = useState(true);

  const mine = user
    ? applications.filter(
        (item) => item.userId === user.id || item.phone === user.phone
      )
    : [];
  const confirmed = mine.filter((item) => item.status === "confirmed").length;
  const firstName = user?.name?.split(" ")[0] || "";
  const myReviews = reviews.filter((item) => item.userId && item.userId === user?.id);
  const upcoming =
    mine.find((item) => item.status === "confirmed") ||
    mine.find((item) => item.status === "new" || item.status === "contacted") ||
    mine[0];

  return (
    <>
      {/* ---------- Mobile ---------- */}
      <div className="lg:hidden">
        <div className="mx-auto w-full max-w-[480px] px-5 pt-[max(26px,env(safe-area-inset-top))] sm:max-w-[640px] md:max-w-[760px]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
                — Kabinet
              </p>
              <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
                {user ? `Salom, ${firstName}` : "Profil"}
              </h1>
            </div>
            <Link
              to="/wishlist"
              aria-label="Saqlanganlar"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[11px] font-semibold ring-line"
            >
              <Heart size={12} /> {count}
            </Link>
          </div>

          {user ? (
            <div className="mt-6 rounded-[26px] border border-black/[0.05] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3.5">
                <span className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full bg-brand text-[18px] font-bold text-white">
                  {initials(user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[16px] font-bold tracking-[-0.03em]">{user.name}</h2>
                  <p className="truncate text-[11px] text-ink-mute">{user.email}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600">
                    <BadgeCheck size={12} /> {formatPhone(user.phone)} tasdiqlangan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Chiqish"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-shell text-ink-mute transition hover:text-red-500"
                >
                  <LogOut size={15} />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-4">
                <Stat value={mine.length} label="Ariza" />
                <Stat value={confirmed} label="Tasdiq" />
                <Stat value={count} label="Saqlangan" />
              </div>
              <TripPlanCard application={upcoming} reviewCount={myReviews.length} />
            </div>
          ) : (
            <div className="mt-6">
              <GuestCard mobile />
            </div>
          )}

          {user && (
            <>
              <div className="mt-6 flex items-end justify-between">
                <h2 className="text-[16px] font-bold tracking-[-0.03em]">Arizalarim</h2>
                <span className="text-[11px] text-ink-mute">{mine.length} ta</span>
              </div>

              {mine.length ? (
                <div className="mt-3 space-y-2.5">
                  {mine.map((item) => (
                    <ApplicationCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-[22px] border border-dashed border-black/10 bg-white px-5 py-7 text-center">
                  <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand">
                    <MapPin size={18} />
                  </span>
                  <p className="mt-3 text-[13px] font-bold">Hali ariza yo‘q</p>
                  <p className="mx-auto mt-1 max-w-[260px] text-[11px] leading-relaxed text-ink-mute">
                    Tur tanlang va “Arizani yuborish” tugmasini bosing — admin siz bilan bog‘lanadi.
                  </p>
                  <Link
                    to="/tours"
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-[11px] font-semibold text-white"
                  >
                    Turlarni ko‘rish <ArrowRight size={13} />
                  </Link>
                </div>
              )}
            </>
          )}

          {user && (
            <div className="mt-6 rounded-[24px] border border-black/[0.05] bg-white px-5 py-1">
              <Toggle
                checked={emailUpdates}
                onChange={setEmailUpdates}
                label="Email orqali safar yangiliklari"
                description="Ariza holati, jo‘nash eslatmalari va yig‘ish ro‘yxati."
              />
              <div className="h-px bg-ink/[0.06]" />
              <Toggle
                checked={slowMode}
                onChange={setSlowMode}
                label="Shoshilmas sayohat rejimi"
                description="Kamroq bildirishnoma, kechroq boshlanish, ko‘proq bo‘sh vaqt."
              />
            </div>
          )}

          <div className="mt-4 space-y-3">
            <SupportCard />
            <StudioLink />
          </div>

          <p className="mt-7 text-center text-[10px] text-ink-mute">
            Wandora Tour · shoshilmas sayohatchilar uchun
          </p>
        </div>
      </div>

      {/* ---------- Desktop ---------- */}
      <div className="hidden lg:block">
        <div className="mx-auto w-full max-w-[1280px] px-8 pt-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">— Kabinet</p>
          <h1 className="mt-3 max-w-[760px] text-[46px] font-bold leading-[1.02] tracking-[-0.05em]">
            {user ? `Sizni ko‘rganimizdan xursandmiz, ${firstName}.` : "Sayohat hisobingiz shu yerdan boshlanadi."}
          </h1>
          <p className="mt-3 text-[13.5px] text-ink-mute">
            {user
              ? `${mine.length} ta ariza · ${count} ta saqlangan yo‘nalish · ${myReviews.length} ta izoh.`
              : "Ism, email va telefon raqamini kiriting — arizalar tarixi shu hisobda saqlanadi."}
          </p>

          {user && (
            <div className="max-w-[520px]">
              <TripPlanCard application={upcoming} reviewCount={myReviews.length} />
            </div>
          )}

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.6fr_1fr] lg:items-start">
            <div className="space-y-4">
              {!user && <GuestCard />}

              {user && (
                <section className="rounded-[28px] border border-black/[0.05] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[16px] font-bold tracking-[-0.03em]">Arizalarim</h2>
                    <span className="text-[11px] text-ink-mute">{mine.length} ta ariza</span>
                  </div>
                  {mine.length ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {mine.map((item) => (
                        <ApplicationCard key={item.id} item={item} />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-[20px] border border-dashed border-black/10 px-6 py-10 text-center">
                      <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand">
                        <MapPin size={18} />
                      </span>
                      <p className="mt-3 text-[13px] font-bold">Hali ariza yo‘q</p>
                      <p className="mx-auto mt-1 max-w-[320px] text-[11.5px] leading-relaxed text-ink-mute">
                        Turlar sahifasidan yo‘nalish tanlab, “Arizani yuborish” tugmasini bosing.
                      </p>
                      <Link
                        to="/tours"
                        className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-5 text-[11.5px] font-semibold text-white"
                      >
                        Turlarni ko‘rish <ArrowRight size={13} />
                      </Link>
                    </div>
                  )}
                </section>
              )}

              {user && (
                <section className="rounded-[28px] border border-black/[0.05] bg-white p-6">
                  <h2 className="text-[16px] font-bold tracking-[-0.03em]">Sozlamalar</h2>
                  <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
                    <Toggle
                      checked={emailUpdates}
                      onChange={setEmailUpdates}
                      label="Email orqali safar yangiliklari"
                      description="Ariza holati va jo‘nash eslatmalari."
                    />
                    <Toggle
                      checked={slowMode}
                      onChange={setSlowMode}
                      label="Shoshilmas sayohat rejimi"
                      description="Kechroq boshlanish, ko‘proq bo‘sh vaqt."
                    />
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-4">
              {user ? (
                <div className="rounded-[28px] border border-black/[0.05] bg-white p-6 text-center">
                  <div className="relative mx-auto w-fit">
                    <span className="grid h-[84px] w-[84px] place-items-center rounded-full bg-brand text-[24px] font-bold text-white">
                      {initials(user.name)}
                    </span>
                    <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-emerald-500 text-white">
                      <BadgeCheck size={13} />
                    </span>
                  </div>
                  <h2 className="mt-4 text-[19px] font-bold tracking-[-0.03em]">{user.name}</h2>
                  <p className="mt-0.5 text-[11.5px] text-ink-mute">{user.email}</p>
                  <p className="mt-1 text-[11px] font-semibold text-ink-soft">
                    {formatPhone(user.phone)}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9.5px] font-bold text-emerald-700">
                    <BadgeCheck size={11} /> Telefon tasdiqlangan
                  </span>
                  <div className="mt-5 grid grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-5">
                    <Stat value={mine.length} label="Ariza" />
                    <Stat value={confirmed} label="Tasdiq" />
                    <Stat value={count} label="Saqlangan" />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      to="/tours"
                      className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand text-[11px] font-semibold text-white"
                    >
                      Yangi ariza <ArrowRight size={12} />
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="grid h-10 w-10 place-items-center rounded-full border border-black/10 text-ink-mute transition hover:border-red-200 hover:text-red-500"
                      aria-label="Chiqish"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-[28px] border border-black/[0.05] bg-white p-6">
                  <h2 className="text-[15px] font-bold tracking-[-0.02em]">Nega hisob kerak?</h2>
                  <ul className="mt-3 space-y-2.5">
                    {[
                      "Ariza yuborganda ma’lumotlar avtomatik to‘ladi",
                      "Admin tasdiqlashini shu yerda kuzatasiz",
                      "Saqlangan yo‘nalishlar qurilmalar orasida saqlanadi",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-soft">
                        <span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-50 text-brand">
                          <CheckCircle2 size={10} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/kirish"
                    className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-brand text-[11.5px] font-semibold text-white"
                  >
                    Hisob yaratish <ArrowRight size={13} />
                  </Link>
                </div>
              )}

              <SupportCard />
              <StudioLink />
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
