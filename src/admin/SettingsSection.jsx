import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  LogOut,
  Send,
  ShieldCheck,
  Smartphone,
  UserRound,
} from "lucide-react";
import { useApp } from "../store/AppContext";

const inputClass =
  "mt-2 h-11 w-full rounded-[13px] border border-black/[0.08] bg-white px-3.5 text-[12.5px] font-medium outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10 placeholder:text-ink-mute/70";

export default function SettingsSection() {
  const { channel, setChannel, admin, logoutAdmin } = useApp();
  const [handle, setHandle] = useState(channel.handle);
  const [title, setTitle] = useState(channel.title);
  const [saved, setSaved] = useState(false);

  function save(event) {
    event.preventDefault();
    setChannel({ handle: handle.trim() || "@wandoratour", title: title.trim() || "Wandora Tour" });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <div className="max-w-[760px]">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">— Tizim</p>
      <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">Sozlamalar</h1>
      <p className="mt-1 text-[11.5px] text-ink-mute">
        Kanal, hisob va demo rejim sozlamalari.
      </p>

      <section className="mt-4 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
            <Send size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Telegram kanal</h2>
            <p className="text-[10px] text-ink-mute">Studiya postlari shu kanal nomida ko‘rinadi</p>
          </div>
        </div>
        <form onSubmit={save} className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Kanal nomi
            </span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Handle
            </span>
            <input value={handle} onChange={(event) => setHandle(event.target.value)} className={inputClass} />
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-[10.5px] font-semibold text-white transition hover:bg-brand-700"
            >
              <Check size={12} /> Saqlash
            </button>
            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
              {saved ? "Saqlandi" : ""}
            </span>
          </div>
        </form>
      </section>

      <section className="mt-3 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink/[0.06] text-ink-soft">
            <UserRound size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Admin hisobi</h2>
            <p className="text-[10px] text-ink-mute">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={logoutAdmin}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 px-3 text-[10px] font-semibold transition hover:border-red-300 hover:text-red-500"
          >
            <LogOut size={11} /> Chiqish
          </button>
        </div>
        <p className="mt-3 rounded-[12px] bg-shell px-3 py-2 text-[10.5px] leading-relaxed text-ink-mute">
          Demo parol: <b className="font-semibold text-ink-soft">wandora2026</b>. Ishlab
          chiqarishda admin kirishi serverdagi haqiqiy autentifikatsiya va 2FA bilan
          almashtirilishi kerak.
        </p>
      </section>

      <section className="mt-3 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-50 text-amber-600">
            <ShieldCheck size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Demo rejim</h2>
            <p className="text-[10px] text-ink-mute">Ma’lumotlar faqat shu brauzerda saqlanadi</p>
          </div>
        </div>
        <ul className="mt-3 space-y-2 text-[10.5px] leading-relaxed text-ink-soft">
          {[
            "Arizalar va foydalanuvchilar localStorage’da saqlanadi — sahifa yangilanganda yo‘qolmaydi.",
            "SMS yuborilmaydi: tasdiqlash kodi ekranda ko‘rsatiladi.",
            "Haqiqiy ishga tushirishda server API (arizalar, OTP) ulanadi — interfeys o‘zgarmaydi.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ink-mute" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <h2 className="text-[13px] font-bold">Havolalar</h2>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <a
            href="/"
            className="flex items-center justify-between rounded-[12px] bg-shell px-3.5 py-2.5 text-[11px] font-semibold transition hover:text-brand"
          >
            <span className="flex items-center gap-2">
              <Smartphone size={12} /> Ommaviy sayt
            </span>
            <ExternalLink size={11} />
          </a>
          <a
            href="/studio"
            className="flex items-center justify-between rounded-[12px] bg-shell px-3.5 py-2.5 text-[11px] font-semibold transition hover:text-brand"
          >
            <span className="flex items-center gap-2">
              <ArrowUpRight size={12} /> Kontent studiyasi
            </span>
            <ExternalLink size={11} />
          </a>
        </div>
      </section>
    </div>
  );
}
