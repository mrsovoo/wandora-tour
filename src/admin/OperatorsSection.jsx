import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clapperboard,
  ExternalLink,
  KeyRound,
  Loader2,
  Plus,
  Radio,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import {
  createOperator,
  deleteOperator,
  deleteReel,
  fetchOperators,
  fetchReels,
  publishReel,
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
    reels: [],
    error: "",
    botUsername: null,
    webhook: false,
    storage: null,
  });
  const [form, setForm] = useState({ name: "", channel: "", place: "", site: "" });
  const [reelForm, setReelForm] = useState({
    title: "",
    video: "",
    image: "",
    caption: "",
    operatorId: "",
  });
  const [note, setNote] = useState({ kind: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => studioKey());

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const [data, reels] = await Promise.all([fetchOperators(), fetchReels()]);
      setState({
        loading: false,
        operators: data.operators || [],
        reels: reels.slice(0, 6),
        error: "",
        botUsername: data.botUsername || null,
        webhook: Boolean(data.webhook),
        storage: data.storage || null,
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error:
          error?.status === 503
            ? "Bazaga ulanmagan — `.env` dagi DATABASE_URL ni tekshiring."
            : "Ma’lumotlarni yuklab bo‘lmadi.",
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

  async function addReel(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote({ kind: "", text: "" });
    try {
      const operator = state.operators.find((item) => item.id === reelForm.operatorId);
      await publishReel({
        title: reelForm.title,
        video: reelForm.video,
        image: reelForm.image,
        caption: reelForm.caption,
        operatorId: reelForm.operatorId || null,
        author: operator?.name || "Wandora Tour",
        place: operator?.place || "",
      });
      setReelForm({ title: "", video: "", image: "", caption: "", operatorId: reelForm.operatorId });
      setNote({ kind: "ok", text: "Reel qo‘shildi — lentada birinchi bo‘lib turadi." });
      await load();
    } catch (error) {
      setNote({
        kind: error?.status === 401 ? "key" : "error",
        text: error?.status === 401 ? "Studio kaliti kerak." : error?.message || "Qo‘shib bo‘lmadi",
      });
    } finally {
      setBusy(false);
    }
  }

  async function removeReel(id, title) {
    setBusy(true);
    try {
      await deleteReel(id);
      setNote({ kind: "ok", text: `“${title}” o‘chirildi.` });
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

          {state.storage && !state.storage.ready && (
            <p className="mt-2 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-relaxed font-medium text-amber-800">
              ⚠ {state.storage.hint} Hozircha klipni pastdagi “Reel qo‘shish” formasi bilan
              (tayyor video havolasi orqali) qo‘shishingiz mumkin.
            </p>
          )}
        </section>
      </div>

      <section className="mt-4 rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-sm lg:p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
            <Clapperboard size={14} />
          </span>
          <div>
            <h2 className="text-[13px] font-bold">Reel qo‘shish</h2>
            <p className="text-[10px] text-ink-mute">
              Telegram’siz ham klip qo‘shish — video havolasi bilan
            </p>
          </div>
        </div>

        <form onSubmit={addReel} className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Sarlavha
            </span>
            <input
              value={reelForm.title}
              onChange={(event) => setReelForm({ ...reelForm, title: event.target.value })}
              placeholder="Registon tongda"
              className={inputClass}
              maxLength={120}
              required
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              <Video size={10} /> Video havolasi (mp4)
            </span>
            <input
              value={reelForm.video}
              onChange={(event) => setReelForm({ ...reelForm, video: event.target.value })}
              placeholder="https://cdn.sayt.uz/kliplar/registon.mp4"
              className={inputClass}
              required
            />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Poster (ixtiyoriy)
            </span>
            <input
              value={reelForm.image}
              onChange={(event) => setReelForm({ ...reelForm, image: event.target.value })}
              placeholder="/images/samarkand.jpg"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Operator
            </span>
            <select
              value={reelForm.operatorId}
              onChange={(event) => setReelForm({ ...reelForm, operatorId: event.target.value })}
              className={inputClass}
            >
              <option value="">— operator tanlanmagan —</option>
              {state.operators.map((operator) => (
                <option key={operator.id} value={operator.id}>
                  {operator.name}
                  {operator.channel ? ` ${operator.channel}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-mute">
              Tavsif (ixtiyoriy)
            </span>
            <textarea
              value={reelForm.caption}
              onChange={(event) => setReelForm({ ...reelForm, caption: event.target.value })}
              placeholder="Birinchi qator sarlavha bo‘lib qoladi."
              rows={2}
              maxLength={600}
              className="mt-2 w-full rounded-[13px] border border-black/[0.08] bg-white px-3.5 py-2.5 text-[12.5px] font-medium outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
            />
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={busy || reelForm.title.trim().length < 2 || !reelForm.video.trim()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[10.5px] font-semibold text-white transition hover:bg-black disabled:opacity-40"
            >
              {busy ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
              Reelni qo‘shish
            </button>
            <span className="text-[10px] text-ink-mute">
              Layk va izohlar 0 dan boshlanadi.
            </span>
          </div>
        </form>

        {state.reels.length > 0 && (
          <ul className="mt-4 divide-y divide-black/[0.05] border-t border-black/[0.05] pt-1">
            {state.reels.map((reel) => (
              <li key={reel.id} className="flex items-center gap-3 py-2.5">
                <span className="h-10 w-7 shrink-0 overflow-hidden rounded-[6px] bg-shell">
                  {reel.image ? (
                    <img src={reel.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-ink-mute">
                      <Video size={12} />
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-semibold">{reel.title}</p>
                  <p className="truncate text-[9.5px] text-ink-mute">
                    {reel.author}
                    {reel.authorChannel ? ` · ${reel.authorChannel}` : ""} · {reel.likes} layk ·{" "}
                    {reel.commentCount} izoh
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeReel(reel.id, reel.title)}
                  aria-label={`${reel.title} reelini o‘chirish`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-mute transition hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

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
