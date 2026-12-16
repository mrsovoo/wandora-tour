import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Database,
  Lock,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  RefreshCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserRound,
} from "lucide-react";
import { useApp } from "../store/AppContext";
import { lockSettings } from "./SettingsGate";
import {
  changeAdminCredentials,
  connectWebhook,
  fetchAdminStatus,
  resetDatabase,
} from "../lib/reelsApi";

const inputClass =
  "mt-2 h-11 w-full rounded-[13px] border border-black/[0.08] bg-white px-3.5 text-[12.5px] font-medium outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10 placeholder:text-ink-mute/70";

function StatusRow({ label, ok, on, off }) {
  return (
    <div className="flex items-center gap-2 rounded-[12px] bg-shell px-3 py-2">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${ok ? "bg-emerald-500" : "bg-amber-400"}`}
      />
      <span className="text-[10.5px] font-semibold text-ink-soft">{label}</span>
      <span
        className={`ml-auto truncate text-[10px] ${ok ? "text-emerald-600" : "text-ink-mute"}`}
        title={ok ? on : off}
      >
        {ok ? on : off}
      </span>
    </div>
  );
}

export default function SettingsSection() {
  const { channel, setChannel, admin, logoutAdmin, setAdminLogin } = useApp();
  const [handle, setHandle] = useState(channel.handle);
  const [title, setTitle] = useState(channel.title);
  const [saved, setSaved] = useState(false);

  const [credLogin, setCredLogin] = useState("");
  const [credCurrent, setCredCurrent] = useState("");
  const [credPassword, setCredPassword] = useState("");
  const [credRepeat, setCredRepeat] = useState("");
  const [credNote, setCredNote] = useState(null);
  const [credBusy, setCredBusy] = useState(false);

  const [status, setStatus] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState(null);

  const loadStatus = useCallback(async () => {
    try {
      setStatus(await fetchAdminStatus());
      setStatusError("");
    } catch (error) {
      setStatus(null);
      setStatusError(error?.status === 503 ? "API javob bermadi" : error?.message || "Xato");
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  async function runWebhook() {
    setBusy("webhook");
    setNote(null);
    try {
      const result = await connectWebhook();
      setNote({ kind: "ok", text: `Webhook ulandi: ${result.description || "ok"}` });
      await loadStatus();
    } catch (error) {
      setNote({
        kind: "error",
        text:
          error?.status === 401
            ? "Studiya kaliti kerak."
            : error?.code === "telegram_not_configured"
              ? "Bot hali sozlanmagan."
              : error?.message || "Ulanmadi",
      });
    } finally {
      setBusy("");
    }
  }

  async function wipe() {
    setBusy("reset");
    setNote(null);
    try {
      const result = await resetDatabase({ confirm: confirmText });
      const a = result.after;
      setNote({
        kind: "ok",
        text: `Baza nolga tushdi — reels ${a.reels}, layklar ${a.likes}, izohlar ${a.comments}.`,
      });
      setConfirmText("");
      await loadStatus();
    } catch (error) {
      setNote({
        kind: "error",
        text:
          error?.status === 401
            ? "Studiya kaliti kerak."
            : error?.code === "confirm_required"
              ? "Tasdiqlash uchun RESET deb yozing."
              : error?.message || "Tozalanmadi",
      });
    } finally {
      setBusy("");
    }
  }


  async function saveCredentials(event) {
    event.preventDefault();
    if (!credCurrent) {
      setCredNote({ kind: "error", text: "Joriy parolni kiriting." });
      return;
    }
    if (credPassword && credPassword !== credRepeat) {
      setCredNote({ kind: "error", text: "Yangi parollar mos kelmadi." });
      return;
    }
    setCredBusy(true);
    setCredNote(null);
    try {
      const result = await changeAdminCredentials({
        login: credLogin.trim() || admin?.login,
        currentPassword: credCurrent,
        password: credPassword || undefined,
      });
      setAdminLogin(result?.login || credLogin.trim() || admin?.login);
      setCredCurrent("");
      setCredPassword("");
      setCredRepeat("");
      setCredNote({ kind: "ok", text: "Saqlandi — keyingi kirishda yangi ma’lumot ishlaydi." });
    } catch (error) {
      const code = error?.code || "";
      setCredNote({
        kind: "error",
        text:
          code === "current_password_incorrect"
            ? "Joriy parol xato."
            : code === "password_too_short"
              ? "Yangi parol kamida 4 belgi bo‘lsin."
              : code === "database_not_configured"
                ? "Baza ulanmagan — hozircha o‘zgartirib bo‘lmaydi."
                : "Saqlanmadi. Qayta urinib ko‘ring.",
      });
    } finally {
      setCredBusy(false);
    }
  }

  function save(event) {
    event.preventDefault();
    setChannel({ handle: handle.trim() || "@wandoratour", title: title.trim() || "Wandora Tour" });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
            — Tizim
          </p>
          <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">
            Sozlamalar
          </h1>
          <p className="mt-1 text-[11.5px] text-ink-mute">Kanal, hisob va tizim holati.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            lockSettings();
            window.location.reload();
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 text-[10.5px] font-semibold text-ink-soft transition hover:text-ink"
        >
          <Lock size={12} /> Qulflash
        </button>
      </div>

      <section className="mt-4 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
            <Database size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Tizim holati</h2>
            <p className="text-[10px] text-ink-mute">Baza, bot va fayllar holati</p>
          </div>
          <button
            type="button"
            onClick={loadStatus}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 px-3 text-[10px] font-semibold transition hover:border-brand/40 hover:text-brand"
          >
            <RefreshCcw size={11} /> Yangilash
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <StatusRow
            label="Ma’lumotlar bazasi"
            ok={status?.database}
            off="ulanmagan"
            on="ulangan"
          />
          <StatusRow label="Telegram bot" ok={status?.telegram} off="ulanmagan" on="ulangan" />
          <StatusRow label="Bot ulanishi" ok={status?.webhook} off="sozlanmagan" on="tayyor" />
          <StatusRow
            label="Video saqlash"
            ok={status?.storage?.ready}
            off="sozlanmagan"
            on={status?.storage?.driver === "blob" ? "bulutda" : "serverda"}
          />
        </div>

        {status?.counts ? (
          <p className="mt-2.5 rounded-[12px] bg-shell px-3 py-2 text-[10.5px] font-medium text-ink-soft">
            reels: {status.counts.reels} · layklar: {status.counts.likes} · izohlar:{" "}
            {status.counts.comments} · operatorlar: {status.counts.operators}
          </p>
        ) : null}


        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={runWebhook}
            disabled={busy === "webhook" || !status?.telegram}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-[10.5px] font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy === "webhook" ? <Loader2 size={12} className="animate-spin" /> : <Link2 size={12} />}
            Webhook’ni ulash
          </button>
          <span className="text-[10px] text-ink-mute">
            {status?.webhook ? "Ulanish faol" : "Hozircha ulanmagan"}
          </span>
        </div>

        <div className="mt-3 rounded-[14px] border border-red-100 bg-red-50/60 p-3">
          <p className="text-[10.5px] font-semibold text-red-600">Bazani nolga tushirish</p>
          <p className="mt-1 text-[10px] leading-relaxed text-red-500/90">
            Barcha reels, layklar va izohlar o‘chadi. Operatorlar saqlanadi. Tasdiqlash uchun{" "}
            <b>RESET</b> deb yozing.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
              placeholder="RESET"
              className="h-9 w-[120px] rounded-[11px] border border-red-200 bg-white px-3 text-[11px] font-semibold uppercase tracking-wider outline-none focus:border-red-400"
            />
            <button
              type="button"
              onClick={wipe}
              disabled={busy === "reset" || confirmText.trim().toUpperCase() !== "RESET"}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-500 px-4 text-[10.5px] font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy === "reset" ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
              Tozalash
            </button>
          </div>
        </div>

        {note ? (
          <p
            className={`mt-2.5 rounded-[12px] px-3 py-2 text-[10.5px] font-medium ${
              note.kind === "ok"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {note.text}
          </p>
        ) : null}
        {statusError ? (
          <p className="mt-2.5 rounded-[12px] bg-amber-50 px-3 py-2 text-[10.5px] font-medium text-amber-700">
            {statusError}
          </p>
        ) : null}
      </section>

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
            <p className="text-[10px] text-ink-mute">
              Kirish: <b className="font-semibold text-ink-soft">{admin?.login || admin?.email}</b>
            </p>
          </div>
          <button
            type="button"
            onClick={logoutAdmin}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 px-3 text-[10px] font-semibold transition hover:border-red-300 hover:text-red-500"
          >
            <LogOut size={11} /> Chiqish
          </button>
        </div>

        <form onSubmit={saveCredentials} className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Yangi login
            </span>
            <input
              value={credLogin}
              onChange={(event) => {
                setCredLogin(event.target.value);
                setCredNote(null);
              }}
              autoCapitalize="none"
              placeholder={admin?.login || "login"}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Joriy parol
            </span>
            <input
              type="password"
              value={credCurrent}
              onChange={(event) => {
                setCredCurrent(event.target.value);
                setCredNote(null);
              }}
              placeholder="••••••••"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Yangi parol
            </span>
            <input
              type="password"
              value={credPassword}
              onChange={(event) => {
                setCredPassword(event.target.value);
                setCredNote(null);
              }}
              placeholder="bo‘sh qoldirsangiz — o‘zgarmaydi"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Parol (takror)
            </span>
            <input
              type="password"
              value={credRepeat}
              onChange={(event) => {
                setCredRepeat(event.target.value);
                setCredNote(null);
              }}
              placeholder="••••••••"
              className={inputClass}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={credBusy}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[10.5px] font-semibold text-white transition hover:bg-ink/85 disabled:opacity-60"
            >
              {credBusy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
              Kirishni yangilash
            </button>
            {credNote ? (
              <span
                className={`text-[10px] font-semibold ${
                  credNote.kind === "ok" ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {credNote.text}
              </span>
            ) : null}
          </div>
        </form>
        <p className="mt-2.5 rounded-[12px] bg-shell px-3 py-2 text-[10.5px] leading-relaxed text-ink-mute">
          Yangilangandan keyin panel shu login va parol bilan ochiladi. Sessiya 30 kun amal qiladi.
        </p>
      </section>

      <section className="mt-3 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-50 text-amber-600">
            <ShieldCheck size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Ma’lumotlar</h2>
            <p className="text-[10px] text-ink-mute">Qayerda saqlanadi va nima ishlaydi</p>
          </div>
        </div>
        <ul className="mt-3 space-y-2 text-[10.5px] leading-relaxed text-ink-soft">
          {[
            "Lidlar va tur takliflari serverda saqlanadi — qurilma almashsangiz ham joyida turadi.",
            "Arizalar va mijozlar shu qurilmada saqlanadi, sahifa yangilanganda yo‘qolmaydi.",
            "Tasdiqlash kodi SMS orqali emas, ekranda ko‘rsatiladi.",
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
