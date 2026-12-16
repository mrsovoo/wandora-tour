import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Compass, MapPin, ShieldCheck, Users } from "lucide-react";
import TravelerCard from "../components/TravelerCard";
import usePageTitle from "../hooks/usePageTitle";
import { travelerStatus, travelers } from "../data/travelers";
import { useApp } from "../store/AppContext";

const filters = [
  { id: "all", label: "Hammasi" },
  { id: "en-route", label: "Hozir yo‘lda" },
  { id: "planned", label: "Rejalashtirgan" },
  { id: "returned", label: "Qaytgan" },
];

export default function Travelers() {
  usePageTitle("Sayohatchilar");
  const { applications, user } = useApp();
  const [filter, setFilter] = useState("all");

  const mine = useMemo(
    () =>
      applications
        .filter((item) => item.slug)
        .map((item) => ({
          id: `app-${item.id}`,
          name: user?.name || item.name || "Wandora sayohatchisi",
          from: "Sizning arizangiz",
          slug: item.slug,
          dates: item.date,
          status:
            item.status === "cancelled"
              ? "returned"
              : item.status === "confirmed"
              ? "planned"
              : "planned",
          note: item.tripTitle,
          mine: true,
        })),
    [applications, user]
  );

  const all = useMemo(() => {
    const seen = new Set();
    return [...mine, ...travelers].filter((item) => {
      const key = `${item.name}-${item.slug}-${item.dates}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [mine]);

  const list = filter === "all" ? all : all.filter((item) => item.status === filter);
  const onTheRoad = all.filter((item) => item.status === "en-route").length;

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-40 pt-[max(26px,env(safe-area-inset-top))] sm:px-6 lg:px-8 lg:pb-16 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
            — Sayohatchilar
          </p>
          <h1 className="mt-3 max-w-[640px] text-[32px] font-bold leading-[1.02] tracking-[-0.045em] lg:text-[46px]">
            Kim qayerga yo‘l olgan.
          </h1>
          <p className="mt-3 max-w-[480px] text-[13px] leading-relaxed text-ink-mute">
            Har bir sayohatchi qayerga ketayotganini o‘zi tanlaydi. Telefon va email
            hech qachon ko‘rsatilmaydi — faqat ism, yo‘nalish va sana.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[11px] font-semibold ring-line">
            <Users size={14} className="text-brand" />
            {all.length} sayohatchi
          </span>
          <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {onTheRoad} yo‘lda
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`h-9 rounded-full px-4 text-[11px] font-semibold transition ${
              filter === item.id
                ? "bg-ink text-white"
                : "bg-white text-ink-soft ring-line hover:text-ink"
            }`}
          >
            {item.label}
            {item.id !== "all" && (
              <span className="ml-1.5 opacity-60">
                {all.filter((traveler) => traveler.status === item.id).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {list.map((traveler) => (
            <TravelerCard key={traveler.id} traveler={traveler} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[24px] border border-dashed border-black/10 bg-white px-6 py-12 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand">
            <MapPin size={18} />
          </span>
          <p className="mt-3 text-[14px] font-bold">
            {all.length ? "Bu holatda hozircha hech kim yo‘q" : "Lenta hozircha bo‘sh"}
          </p>
          <p className="mx-auto mt-1 max-w-[320px] text-[11.5px] leading-relaxed text-ink-mute">
            {all.length
              ? "Filtrni o‘zgartirib ko‘ring."
              : "Ariza yuborgan sayohatchilar shu yerda ko‘rinadi — siz ham birinchi bo‘ling."}
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-3 rounded-[26px] bg-ink p-5 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
            <Compass size={17} />
          </span>
          <div>
            <p className="text-[14px] font-bold tracking-[-0.02em]">Siz ham ro‘yxatda ko‘rinasiz</p>
            <p className="mt-1 max-w-[440px] text-[11px] leading-relaxed text-white/55">
              Ariza yuborganingizda yo‘nalish va sana shu lentada chiqadi. Ism va sana
              — xolos, boshqa ma’lumot yopiq qoladi.
            </p>
            <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-white/40">
              <ShieldCheck size={11} /> Telefon va email hech qachon ochilmaydi
            </p>
          </div>
        </div>
        <Link
          to="/tours"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-white px-5 text-[11.5px] font-bold text-ink transition hover:bg-brand-100"
        >
          Safar tanlash <ArrowUpRight size={14} />
        </Link>
      </div>
    </div>
  );
}
