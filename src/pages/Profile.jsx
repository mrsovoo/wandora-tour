import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Download,
  FileText,
  Headphones,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  PenLine,
  Send,
} from "lucide-react";
import SmartImage from "../components/SmartImage";
import usePageTitle from "../hooks/usePageTitle";
import { destinations, money } from "../data/travel";
import { useApp } from "../store/AppContext";

const nextTrip = {
  slug: "bali",
  title: "Bali klassikasi",
  dates: "12 – 19-iyun 2026",
  days: 7,
  travellers: 2,
  price: 1318,
  status: "12 kun qoldi",
};

const pastTrips = [
  {
    slug: "kyoto",
    title: "Kioto kuzgi yo‘llari",
    dates: "03 – 09-noyabr 2025",
    image: "/images/kyoto-street.jpg",
  },
  {
    slug: "samarkand",
    title: "Samarqand — ipak yo‘li",
    dates: "14 – 18-aprel 2025",
    image: "/images/samarkand-square.jpg",
  },
];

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
        <span className="mt-0.5 block text-[10.5px] text-ink-mute">{description}</span>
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

function downloadItinerary() {
  const destination = destinations[0];
  const text = [
    "WANDORA — BALI",
    nextTrip.dates,
    `${nextTrip.travellers} kishi · ${nextTrip.days} kun`,
    "",
    "1-KUN — Kelish, Seminyak",
    "  Aeroportdan transfer, suv bo‘yida shoshilmas kechki ovqat.",
    "",
    "2-KUN — Ulun Danu Beratan",
    "  Suzuvchi ibodatxonada tong, tog‘ ko‘li bo‘ylab sayr.",
    "",
    "3-KUN — Ubud",
    "  Guruch terassalari, jungle mehmonxonasiga joylashish.",
    "",
    "4-KUN — Nusa Penida",
    "  Qayiq kuni, Kelingking qoyasi, rifda suzish.",
    "",
    "5-KUN — Uluwatu",
    "  Ibodatxonada quyosh botishi, dengiz mahsulotlari kechki ovqati.",
    "",
    "6-KUN — Bo‘sh kun",
    "  Ovqat pishirish darsi yoki spa — o‘zingiz tanlang.",
    "",
    "7-KUN — Jo‘nash",
    "",
    `Mahalliy gid: ${destination.guide.name}`,
    "Savollar: hello@wandora.travel",
  ].join("\n");

  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wandora-bali-marshrut.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-[19px] font-extrabold tracking-[-0.03em]">{value}</p>
      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-ink-mute">
        {label}
      </p>
    </div>
  );
}

function MobileProfile({ saved }) {
  usePageTitle("Kabinet");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [slowMode, setSlowMode] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="lg:hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 sm:max-w-[640px] md:max-w-[760px] pt-[max(26px,env(safe-area-inset-top))]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
              — Kabinet
            </p>
            <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em]">
              Profil
            </h1>
          </div>
          <Link
            to="/wishlist"
            className="rounded-full bg-white px-3.5 py-2 text-[11px] font-semibold ring-line"
          >
            {saved} ta
          </Link>
        </div>

        <div className="mt-7 flex flex-col items-center rounded-[28px] bg-white p-6 ring-line">
          <div className="relative">
            <SmartImage
              src="/images/avatar.jpg"
              alt="Andrew Miller"
              className="h-[84px] w-[84px] rounded-full"
            />
            <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-ink text-white">
              <Star size={12} className="fill-star text-star" />
            </span>
          </div>
          <h2 className="mt-4 text-[18px] font-bold tracking-[-0.03em]">Andrew Miller</h2>
          <p className="mt-0.5 text-[11.5px] text-ink-mute">andrew@wandora.travel</p>
          <span className="mt-3 rounded-full bg-shell px-3 py-1.5 text-[10px] font-semibold text-ink-soft">
            2023 yildan shoshilmas sayohatchi
          </span>

          <div className="mt-5 grid w-full grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-5">
            <Stat value="3" label="Safar" />
            <Stat value="6" label="Mamlakat" />
            <Stat value={saved} label="Saqlangan" />
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <h2 className="text-[16px] font-bold tracking-[-0.03em]">Keyingi safaringiz</h2>
          <Link
            to={`/destinations/${nextTrip.slug}`}
            className="text-[11.5px] font-semibold underline decoration-ink/25 underline-offset-4"
          >
            Ko‘rish
          </Link>
        </div>

        <Link
          to={`/destinations/${nextTrip.slug}`}
          className="mt-3 flex overflow-hidden rounded-[24px] bg-white p-2.5 ring-line"
        >
          <SmartImage
            src="/images/bali-hero.jpg"
            alt={nextTrip.title}
            position="50% 60%"
            className="h-[104px] w-[92px] shrink-0 rounded-[18px]"
          />
          <div className="flex min-w-0 flex-1 flex-col px-3 py-1.5">
            <span className="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-brand-800">
              {nextTrip.status}
            </span>
            <h3 className="mt-1.5 truncate text-[14.5px] font-bold tracking-[-0.02em]">
              {nextTrip.title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-ink-mute">
              <CalendarDays size={11} /> {nextTrip.dates}
            </p>
            <p className="mt-1 flex items-center gap-3 text-[10.5px] text-ink-mute">
              <span className="flex items-center gap-1">
                <Users size={11} /> {nextTrip.travellers}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={11} /> Bali
              </span>
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => {
            downloadItinerary();
            setDownloaded(true);
          }}
          className="mt-3 flex h-[52px] w-full items-center justify-between rounded-full bg-ink pl-5 pr-1.5 text-white"
        >
          <span className="text-[12.5px] font-semibold">
            {downloaded ? "Marshrut qurilmangizga saqlandi" : "Marshrutni yuklab olish"}
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
            <Download size={15} />
          </span>
        </button>

        <div className="mt-7 rounded-[24px] bg-white px-5 py-2 ring-line">
          <Toggle
            checked={emailUpdates}
            onChange={setEmailUpdates}
            label="Email orqali safar yangiliklari"
            description="Darvoza o‘zgarishi, yig‘ish ro‘yxati va jo‘nashdan oldin eslatma."
          />
          <div className="h-px bg-ink/[0.06]" />
          <Toggle
            checked={slowMode}
            onChange={setSlowMode}
            label="Shoshilmas sayohat rejimi"
            description="Kamroq bildirishnoma, kechroq boshlanish, ko‘proq bo‘sh vaqt."
          />
        </div>

        <div className="mt-5 overflow-hidden rounded-[24px] bg-white ring-line">
          <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <CreditCard size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">To‘lov usullari</p>
              <p className="text-[10.5px] text-ink-mute">Visa ···· 4242</p>
            </div>
            <ShieldCheck size={15} className="ml-auto text-ink-mute" />
          </div>
          <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <FileText size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">Sayohat hujjatlari</p>
              <p className="text-[10.5px] text-ink-mute">Pasport saqlangan · 2031 yilgacha amal qiladi</p>
            </div>
            <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
          </div>
          <a
            href="mailto:hello@wandora.travel"
            className="flex items-center gap-3 px-5 py-4"
          >
            <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
              <Headphones size={16} className="text-ink-soft" />
            </span>
            <div>
              <p className="text-[12px] font-semibold">Yordam va qo‘llab-quvvatlash</p>
              <p className="text-[10.5px] text-ink-mute">hello@wandora.travel</p>
            </div>
            <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
          </a>
        </div>

        <Link
          to="/studio"
          className="mt-5 flex items-center gap-3 rounded-[22px] bg-ink p-4 text-white"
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

        <p className="mt-7 text-center text-[10px] text-ink-mute">
          Wandora · 1.0.0 versiya · shoshilmas sayohatchilar uchun
        </p>
      </div>
    </div>
  );
}

function DesktopProfile({ saved }) {
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [slowMode, setSlowMode] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-[1340px] px-8 pt-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
          — Kabinet
        </p>
        <h1 className="mt-3 text-[48px] font-bold leading-none tracking-[-0.05em]">
          Sizni ko‘rganimizdan xursandmiz, Andrew.
        </h1>
        <p className="mt-3 text-[13.5px] text-ink-mute">
          Uch safar ortda qoldi, juda yaxshisi oldinda.
        </p>

        <div className="mt-9 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[28px] border border-black/[0.05] bg-white">
              <div className="grid sm:grid-cols-[240px_1fr]">
                <SmartImage
                  src="/images/bali-hero.jpg"
                  alt="Bali"
                  position="50% 60%"
                  className="h-[220px] w-full sm:h-full"
                />
                <div className="p-6">
                  <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-brand-800">
                    {nextTrip.status}
                  </span>
                  <h2 className="mt-3 text-[24px] font-bold tracking-[-0.035em]">
                    {nextTrip.title}
                  </h2>
                  <p className="mt-1.5 text-[12px] text-ink-mute">
                    {nextTrip.dates} · {nextTrip.days} kun · {nextTrip.travellers} kishi
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-soft">
                    <Users size={13} /> Gid: Made Wirawan
                    <span className="ml-2 h-1 w-1 rounded-full bg-ink-mute" />
                    <span>{money(nextTrip.price)} to‘langan</span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/destinations/${nextTrip.slug}`}
                      className="flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12px] font-semibold text-white"
                    >
                      Safarni ko‘rish <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        downloadItinerary();
                        setDownloaded(true);
                      }}
                      className="flex h-11 items-center gap-2 rounded-full border border-black/10 px-4 text-[12px] font-semibold transition hover:border-ink/30"
                    >
                      <Download size={14} />
                      {downloaded ? "Saqlandi" : "Marshrut"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold tracking-[-0.03em]">
                  O‘tgan safarlar
                </h2>
                <span className="text-[11px] text-ink-mute">2 ta yo‘l</span>
              </div>
              <div className="mt-4 divide-y divide-ink/[0.06]">
                {pastTrips.map((trip) => (
                  <Link
                    key={trip.slug}
                    to={`/destinations/${trip.slug}`}
                    className="group flex items-center gap-3 py-3"
                  >
                    <SmartImage
                      src={trip.image}
                      alt={trip.title}
                      className="h-14 w-14 shrink-0 rounded-[14px]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">{trip.title}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-mute">{trip.dates}</p>
                    </div>
                    <span className="ml-auto rounded-full bg-shell px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                      Yakunlangan
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="ml-3 text-ink-mute transition group-hover:text-ink"
                    />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6">
              <h2 className="text-[16px] font-bold tracking-[-0.03em]">Sozlamalar</h2>
              <div className="mt-3 grid gap-x-8 sm:grid-cols-2">
                <Toggle
                  checked={emailUpdates}
                  onChange={setEmailUpdates}
                  label="Email orqali safar yangiliklari"
                  description="Darvoza o‘zgarishi, yig‘ish ro‘yxati va jo‘nash eslatmalari."
                />
                <Toggle
                  checked={slowMode}
                  onChange={setSlowMode}
                  label="Shoshilmas sayohat rejimi"
                  description="Kechroq boshlanish, ko‘proq bo‘sh vaqt, kamroq bildirishnoma."
                />
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[28px] border border-black/[0.05] bg-white p-6 text-center">
              <div className="relative mx-auto w-fit">
                <SmartImage
                  src="/images/avatar.jpg"
                  alt="Andrew Miller"
                  className="h-[88px] w-[88px] rounded-full"
                />
                <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-ink text-white">
                  <Star size={12} className="fill-star text-star" />
                </span>
              </div>
              <h2 className="mt-4 text-[19px] font-bold tracking-[-0.03em]">
                Andrew Miller
              </h2>
              <p className="mt-1 text-[11.5px] text-ink-mute">andrew@wandora.travel</p>
              <p className="mt-3 inline-block rounded-full bg-shell px-3 py-1.5 text-[10px] font-semibold text-ink-soft">
                2023 yildan shoshilmas sayohatchi
              </p>
              <div className="mt-5 grid grid-cols-3 divide-x divide-ink/10 border-t border-ink/[0.07] pt-5">
                <Stat value="3" label="Safar" />
                <Stat value="6" label="Mamlakat" />
                <Stat value={saved} label="Saqlangan" />
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-black/[0.05] bg-white">
              <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <CreditCard size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">To‘lov usullari</p>
                  <p className="text-[10.5px] text-ink-mute">Visa ···· 4242</p>
                </div>
                <ShieldCheck size={15} className="ml-auto text-ink-mute" />
              </div>
              <div className="flex items-center gap-3 border-b border-ink/[0.06] px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <FileText size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">Sayohat hujjatlari</p>
                  <p className="text-[10.5px] text-ink-mute">
                    Pasport saqlangan · 2031 yilgacha amal qiladi
                  </p>
                </div>
              </div>
              <a href="mailto:hello@wandora.travel" className="flex items-center gap-3 px-5 py-4">
                <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-shell">
                  <Headphones size={16} className="text-ink-soft" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold">Yordam va qo‘llab-quvvatlash</p>
                  <p className="text-[10.5px] text-ink-mute">hello@wandora.travel</p>
                </div>
                <ArrowUpRight size={15} className="ml-auto text-ink-mute" />
              </a>
            </div>

            <Link
              to="/studio"
              className="flex items-center justify-between gap-4 rounded-[24px] bg-brand p-5 text-white shadow-[0_18px_40px_-24px_rgba(10,127,224,0.9)]"
            >
              <div>
                <p className="text-[13px] font-bold">Kontent studiyasi</p>
                <p className="mt-0.5 text-[10.5px] text-white/70">
                  Post yozing — sayt va kanalga chiqarish
                </p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15">
                <PenLine size={16} />
              </span>
            </Link>

            <Link
              to="/wishlist"
              className="flex items-center justify-between rounded-[24px] bg-ink p-5 text-white"
            >
              <div>
                <p className="text-[13px] font-bold">Saqlanganlaringiz</p>
                <p className="mt-0.5 text-[10.5px] text-white/50">
                  {saved} ta joy
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { count } = useApp();
  return (
    <>
      <MobileProfile saved={count} />
      <DesktopProfile saved={count} />
    </>
  );
}
