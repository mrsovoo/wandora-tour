import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clapperboard, Send, Sparkles } from "lucide-react";
import ReelCard from "../components/ReelCard";
import ReelViewer from "../components/ReelViewer";
import usePageTitle from "../hooks/usePageTitle";
import { reels } from "../data/reels";

const telegramUrl = import.meta.env.VITE_TELEGRAM_URL || "https://t.me/wandoratour";

export default function Reels() {
  usePageTitle("Reels");
  const [active, setActive] = useState(null);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-40 pt-[max(26px,env(safe-area-inset-top))] lg:pb-16 sm:px-6 lg:px-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">
            — Reels
          </p>
          <h1 className="mt-3 max-w-[620px] text-[32px] font-bold leading-[1.02] tracking-[-0.045em] lg:text-[46px]">
            Harakatdagi sayohat.
          </h1>
          <p className="mt-3 max-w-[480px] text-[13px] leading-relaxed text-ink-mute">
            Guruhdan olingan qisqa lahzalalar: tonggi ibodatxonalar, shar ostidagi
            osmon, chiroqli ko‘chalar. Bosib ko‘ring — har biri 30 soniya.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[11px] font-semibold ring-line">
            <Clapperboard size={14} className="text-brand" />
            {reels.length} reel
          </span>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[11px] font-semibold text-white transition hover:bg-ink-soft"
          >
            <Send size={13} /> Telegram
          </a>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {reels.map((reel) => (
          <ReelCard key={reel.id} reel={reel} onOpen={(item) => setActive(item)} />
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-brand/15 bg-brand-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white">
            <Sparkles size={16} />
          </span>
          <div>
            <p className="text-[13px] font-bold text-brand-900">Telegram guruhda bo‘ling</p>
            <p className="mt-0.5 max-w-[440px] text-[11px] leading-relaxed text-brand-800/80">
              Yangi lahzalalar avval guruhga tushadi. Rasm yoki qisqa video yuboring —
              moderator tanlaganlari keyingi bosqichda shu lentada kartochka bo‘ladi.
            </p>
          </div>
        </div>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[11px] font-semibold text-brand-800 ring-1 ring-brand/20 transition hover:bg-brand hover:text-white"
        >
          Guruhga qo‘shilish <ArrowUpRight size={13} />
        </a>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-ink p-5 text-white sm:p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
            — Keyingi qadam
          </p>
          <p className="mt-1 text-[18px] font-bold tracking-[-0.03em]">
            Reeldagi joyni o‘z ko‘zingiz bilan ko‘ring.
          </p>
        </div>
        <Link
          to="/tours"
          className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[11.5px] font-bold text-ink transition hover:bg-brand-100"
        >
          Safarlarni ko‘rish <ArrowUpRight size={14} />
        </Link>
      </div>

      {active && (
        <ReelViewer
          items={reels}
          startIndex={reels.findIndex((item) => item.id === active.id)}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
