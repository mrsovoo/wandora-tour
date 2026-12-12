import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  ExternalLink,
  KeyRound,
  Loader2,
  Plus,
  Radio,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import {
  createOperator,
  deleteOperator,
  fetchOperators,
  saveStudioKey,
  studioKey,
} from "../lib/reelsApi";
import { formatDate } from "../data/news";

const inputClass =
  "mt-2 h-11 w-full rounded-[13px] border border-black/[0.08] bg-white px-3.5 text-[12.5px] font-medium outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10 placeholder:text-ink-mute/70";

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

export default function OperatorsSection() {
  const [state, setState] = useState({
    loading: true,
    operators: [],
    error: "",
    botUsername: null,
    webhook: false,
  });
  const [form, setForm] = useState({ name: "", channel: "", place: "", site: "" });
  const [note, setNote] = useState({ kind: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => studioKey());

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const data = await fetchOperators();
      setState({
        loading: false,
        operators: data.operators || [],
        error: "",
        botUsername: data.botUsername || null,
        webhook: Boolean(data.webhook),
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error:
          error?.status === 503
            ? "Bazaga ulanmagan — `.env` dagi DATABASE_URL ni tekshiring."
            : "Operatorlarni yuklab bo‘lmadi.",
      }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addOperator(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote({ kind: "", text: "" });
    try {
      await createOperator({
        name: form.name,
        channel: form.channel,
        place: form.place,
        site: form.site,
      });
      setForm({ name: "", channel: "", place: "", site: "" });
      setNote({ kind: "ok", text: "Operator qo‘shildi — endi botni kanalga admin qiling." });
      await load();
    } catch (error) {
      if (error?.status === 401) {
        setNote({ kind: "key", text: "Studio kaliti kerak." });
      } else {
        setNote({ kind: "error", text: error?.message || "Qo‘shib bo‘lmadi" });
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(id, name) {
    setBusy(true);
    try {
      await deleteOperator(id);
      setNote({ kind: "ok", text: `${name} o‘chirildi. Reellari saytda qoladi.` });
      await load();
    } catch (error) {
      setNote({ kind: "error", text: error?.message || "O‘chirib bo‘lmadi" });
    } finally {
      setBusy(false);
    }
  }

  function saveKey(event) {
    event.preventDefault();
    saveStudioKey(key.trim());
    setNote({ kind: "ok", text: "Kalit saqlandi." });
    load();
  }

  const botLink = state.botUsername
    ? `https://t.me/${state.botUsername.replace(/^@/, "")}`
    : null;

  return (
    <div className="max-w-[860px]">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">
        — Hamkorlar
      </p>
      <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">Operatorlar</h1>
      <p className="mt-1 max-w-[560px] text-[11.5px] leading-relaxed text-ink-mute">
        Har bir tur operatorining o‘z Telegram kanali bor. Bot kanalga admin bo‘lsa,
        operator video tashlaganda u avtomatik <span className="font-semibold text-ink">/reels</span>{" "}
        lentasiga tushadi — layk va izoh noldan boshlanadi.
      </p>

      {state.error && (
        <div className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] font-medium text-amber-800">
          {state.error}
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <Plus size={14} />
            </span>
            <div>
              <h2 className="text-[13px] font-bold">Operator qo‘shish</h2>
              <p className="text-[10px] text-ink-mute">Kanal @username yoki -100... id bilan</p>
            </div>
          </div>

          <form onSubmit={addOperator} className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
                Nomi
              </span>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Samarqand Travel"
                className={inputClass}
                required
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
                Telegram kanal
              </span>
              <input
                value={form.channel}
                onChange={(event) => setForm({ ...form, channel: event.target.value })}
                placeholder="@samarqand_travel"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
                Joy
              </span>
              <input
                value={form.place}
                onChange={(event) => setForm({ ...form, place: event.target.value })}
                placeholder="Samarqand, O‘zbekiston"
                className={inputClass}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
                Sayt yoki Instagram (ixtiyoriy)
              </span>
              <input
                value={form.site}
                onChange={(event) => setForm({ ...form, site: event.target.value })}
                placeholder="https://samarqandtravel.uz"
                className={inputClass}
              />
            </label>
            <div className="flex items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={busy || form.name.trim().length < 2}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-[10.5px] font-semibold text-white transition hover:bg-brand-700 disabled:opacity-40"
              >
                {busy ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                Qo‘shish
              </button>
              {note.text && (
                <span
                  className={`text-[10px] font-semibold ${
                    note.kind === "error" || note.kind === "key"
                      ? "text-red-500"
                      : "text-emerald-600"
                  }`}
                >
                  {note.text}
                </span>
              )}
            </div>
          </form>

          {note.kind === "key" && (
            <form onSubmit={saveKey} className="mt-3 flex items-end gap-2 rounded-[16px] bg-shell p-3">
              <label className="block flex-1">
                <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
                  <KeyRound size={10} /> Studio kaliti
                </span>
                <input
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  className={inputClass}
                  placeholder="STUDIO_KEY"
                />
              </label>
              <button
                type="submit"
                className="h-11 rounded-[13px] bg-ink px-3 text-[10.5px] font-semibold text-white"
              >
                Saqlash
              </button>
            </form>
          )}
        </section>

        <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink/[0.05] text-ink-soft">
              <Radio size={14} />
            </span>
            <div>
              <h2 className="text-[13px] font-bold">Qanday ulanadi</h2>
              <p className="text-[10px] text-ink-mute">Uch qadam, keyin avtomatik</p>
            </div>
            <span
              className={`ml-auto rounded-full px-2 py-1 text-[9px] font-bold ${
                state.webhook ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}
            >
              {state.webhook ? "Webhook tayyor" : "Webhook yoqilmagan"}
            </span>
          </div>

          <ol className="mt-3 space-y-2.5 text-[11px] leading-relaxed text-ink-soft">
            <li className="flex gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[9.5px] font-bold text-brand-700">
                1
              </span>
              <span>
                Operator kanaliga{" "}
                {botLink ? (
                  <a
                    href={botLink}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-semibold text-brand underline underline-offset-2"
                  >
                    @{state.botUsername.replace(/^@/, "")}
                  </a>
                ) : (
                  <span className="font-semibold">botni</span>
                )}{" "}
                admin qilib qo‘shing (post yuborish huquqi bilan).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[9.5px] font-bold text-brand-700">
                2
              </span>
              <span>Kanalga video tashlang — tavsifning birinchi qatori sarlavha bo‘ladi.</span>
            </li>
            <li className="flex gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[9.5px] font-bold text-brand-700">
                3
              </span>
              <span>
                Klip <span className="font-semibold text-ink">/reels</span> da operator nomi va
                kanali bilan chiqadi. Layk va izoh — 0 dan.
              </span>
            </li>
          </ol>

          <p className="mt-3 rounded-[14px] bg-shell px-3 py-2 text-[10px] leading-relaxed text-ink-mute">
            Webhook: <code className="font-semibold text-ink-soft">npm run telegram:webhook</code>{" "}
            (<code>PUBLIC_API_URL</code> + <code>TELEGRAM_WEBHOOK_SECRET</code> kerak). Video
            hajmi {(Number(import.meta.env.VITE_MAX_VIDEO_MB) || 20)} MB gacha.
          </p>
        </section>
      </div>

      <section className="mt-4 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <h2 className="text-[13px] font-bold">Ulangan operatorlar</h2>
          <span className="rounded-full bg-shell px-2 py-0.5 text-[9.5px] font-bold text-ink-mute">
            {state.operators.length}
          </span>
          <button
            type="button"
            onClick={load}
            className="ml-auto inline-flex h-8 items-center gap-1 rounded-full bg-shell px-3 text-[10px] font-semibold text-ink-soft transition hover:bg-black/[0.06]"
          >
            <RefreshCw size={11} className={state.loading ? "animate-spin" : ""} /> Yangilash
          </button>
        </div>

        {state.loading && state.operators.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-mute">
            <Loader2 size={12} className="animate-spin" /> Yuklanmoqda…
          </p>
        ) : state.operators.length === 0 ? (
          <p className="mt-4 rounded-[16px] border border-dashed border-black/10 px-4 py-6 text-center text-[11px] text-ink-mute">
            Hali operator yo‘q — yuqoridagi forma bilan birinchisini qo‘shing.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-black/[0.05]">
            {state.operators.map((operator) => (
              <li key={operator.id} className="flex items-center gap-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand to-brand-800 text-[10px] font-bold text-white">
                  {operator.logo ? (
                    <img src={operator.logo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials(operator.name)
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 text-[12px] font-semibold">
                    <span className="truncate">{operator.name}</span>
                    {operator.verified && (
                      <BadgeCheck size={12} className="shrink-0 fill-brand text-white" />
                    )}
                  </p>
                  <p className="flex flex-wrap items-center gap-1 text-[10px] text-ink-mute">
                    {operator.channel ? (
                      <a
                        href={`https://t.me/${operator.channel.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-0.5 font-semibold text-brand-700"
                      >
                        {operator.channel} <ExternalLink size={9} />
                      </a>
                    ) : (
                      <span>{operator.chatId || "kanal yo‘q"}</span>
                    )}
                    {operator.place && <span>· {operator.place}</span>}
                  </p>
                </div>
                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-[11px] font-bold tabular-nums">{operator.reelCount} reel</p>
                  <p className="text-[9px] text-ink-mute">
                    {operator.lastReelAt ? formatDate(operator.lastReelAt) : "hali video yo‘q"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(operator.id, operator.name)}
                  aria-label={`${operator.name} operatorini o‘chirish`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-mute transition hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-mute">
        <Send size={11} /> Kanal posti kelganda layk va izohlar 0 bo‘ladi — raqamlar faqat
        haqiqiy harakatlardan yig‘iladi.
        {state.webhook && (
          <span className="ml-1 inline-flex items-center gap-1 font-semibold text-emerald-600">
            <Check size={11} /> avtomatik qabul yoqilgan
          </span>
        )}
      </p>
    </div>
  );
}
