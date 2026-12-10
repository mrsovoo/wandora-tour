import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Image as ImageIcon,
  Link2,
  PenLine,
  Send,
  Settings2,
  Trash2,
} from "lucide-react";
import SmartImage from "../components/SmartImage";
import usePageTitle from "../hooks/usePageTitle";
import { useApp } from "../store/AppContext";
import { destinations, getDestination } from "../data/travel";
import { channelMessage, sendToChannel, shareUrl } from "../lib/publish";
import { formatDate } from "../data/news";

const tags = ["Yangi marshrut", "Mavsum", "Yangi gid", "Yangilik", "Chegirma"];
const photos = destinations.map((destination) => ({
  src: destination.cover,
  label: destination.city,
}));

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
          {label}
        </span>
        {hint && <span className="text-[10px] text-ink-mute">{hint}</span>}
      </span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

const inputClass =
  "w-full rounded-[16px] border border-black/[0.08] bg-white px-4 py-3 text-[13px] font-medium text-ink outline-none transition placeholder:text-ink-mute/70 focus:border-brand/50 focus:ring-4 focus:ring-brand/10";

function TelegramPreview({ draft }) {
  const { channel } = useApp();
  const text = channelMessage({
    ...draft,
    title: draft.title.trim() || "Post sarlavhasi",
    body: draft.body.trim() || "Matn shu yerda ko‘rinadi. Qisqa, aniq va bir chaqirimda o‘qiladigan.",
  });
  const [title, ...rest] = text.split("\n");

  return (
    <div className="overflow-hidden rounded-[24px] bg-[#17212b] shadow-card">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <img src="/brand/wandora-mark.png" alt="" className="h-7 w-7 rounded-full" />
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-semibold text-white">{channel.title}</p>
          <p className="text-[9.5px] text-white/45">{channel.handle} · kanal</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-white/60">
          <Send size={9} /> Telegram
        </span>
      </div>

      <div className="px-3 pb-3 pt-3">
        <div className="max-w-[92%] rounded-[16px] rounded-tl-[5px] bg-[#182533] px-3 py-2.5">
          {draft.image && (
            <SmartImage
              src={draft.image}
              alt=""
              className="mb-2.5 aspect-[1.6] w-full rounded-[12px]"
            />
          )}
          <p className="text-[12px] font-bold leading-snug text-white">{title}</p>
          <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-white/75">
            {rest.join("\n").trim()}
          </p>
          <p className="mt-2 text-right text-[8.5px] text-white/35">12:04 · ko‘rildi</p>
        </div>
        <p className="mt-2 pl-1 text-[8.5px] text-white/30">Kanalga post sifatida chiqadi</p>
      </div>
    </div>
  );
}

function SitePreview({ draft }) {
  const destination = draft.destination ? getDestination(draft.destination) : null;
  return (
    <div className="rounded-[24px] border border-black/[0.06] bg-white p-3 shadow-card">
      <div className="flex items-center gap-1.5 px-1 pb-2.5">
        <span className="h-2 w-2 rounded-full bg-black/10" />
        <span className="h-2 w-2 rounded-full bg-black/10" />
        <span className="h-2 w-2 rounded-full bg-black/10" />
        <span className="ml-2 truncate text-[9px] font-medium text-ink-mute">
          wandora.tour/news
        </span>
      </div>
      <div className="relative aspect-[1.6] overflow-hidden rounded-[18px] bg-ink">
        <SmartImage src={draft.image} alt="" className="absolute inset-0" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink backdrop-blur">
          {draft.tag || "Yangilik"}
        </span>
      </div>
      <div className="px-1.5 pb-1 pt-3">
        <h3 className="clamp-2 text-[15px] font-bold leading-snug tracking-[-0.02em]">
          {draft.title || "Post sarlavhasi"}
        </h3>
        <p className="mt-1.5 clamp-3 text-[11px] leading-relaxed text-ink-mute">
          {draft.body || "Matn shu yerda ko‘rinadi."}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[10px] text-ink-mute">
          <span>{formatDate(Date.now())}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
            {destination ? destination.city : "Yangiliklar"} <ArrowUpRight size={11} />
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Studio({ embedded = false }) {
  usePageTitle(embedded ? "Postlar" : "Kontent studiyasi");
  const { posts, channel, setChannel, publishPost, markChannelSent, removePost } = useApp();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState(destinations[0].cover);
  const [tag, setTag] = useState(tags[0]);
  const [destination, setDestination] = useState(destinations[0].slug);
  const [preview, setPreview] = useState("telegram");
  const [note, setNote] = useState(null);
  const [publishedId, setPublishedId] = useState(null);
  const [busy, setBusy] = useState(false);

  const draft = { title, body, image, tag, destination, channel: channel.handle };
  const ready = title.trim().length > 3 && body.trim().length > 12;
  const endpoint = Boolean(import.meta.env.VITE_TELEGRAM_ENDPOINT);

  const count = useMemo(
    () => posts.filter((post) => post.status === "channel").length,
    [posts]
  );

  function resetForm() {
    setTitle("");
    setBody("");
    setImage(destinations[0].cover);
    setTag(tags[0]);
    setDestination(destinations[0].slug);
    setPublishedId(null);
    setNote(null);
  }

  function publishSite() {
    if (!ready) return;
    const id = publishPost(draft);
    setPublishedId(id);
    setNote({ kind: "ok", text: "Saytga chiqarildi. Post Yangiliklar sahifasida." });
  }

  async function publishChannel() {
    if (!ready || busy) return;
    setBusy(true);
    const id = publishedId || publishPost(draft);
    setPublishedId(id);

    const result = await sendToChannel({ post: draft, channel: channel.handle });

    if (result.ok) {
      markChannelSent(id);
      setNote({ kind: "ok", text: "Saytga chiqarildi va kanalga yuborildi." });
    } else if (result.reason === "not-configured") {
      try {
        await navigator.clipboard.writeText(result.text);
      } catch {
        /* clipboard can be blocked — the share window still opens */
      }
      window.open(shareUrl(result.text), "_blank", "noopener,noreferrer");
      setNote({
        kind: "warn",
        text: "Bot tokeni hali ulanmagan: post saytga chiqdi, xabar nusxalandi va Telegram oynasi ochildi.",
      });
    } else {
      setNote({
        kind: "warn",
        text: "Post saytga chiqdi, lekin kanalga yuborilmadi. Sozlamalarni tekshiring.",
      });
    }
    setBusy(false);
  }

  return (
    <div className={embedded ? "w-full" : "mx-auto w-full max-w-[1340px] px-5 pt-[max(26px,env(safe-area-inset-top))] sm:max-w-[680px] lg:max-w-[1120px] lg:px-8 lg:pt-12"}>
      <div className={embedded ? "hidden" : "flex flex-wrap items-end justify-between gap-4"}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
            — Nashr markazi
          </p>
          <h1 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em] lg:mt-3 lg:text-[46px]">
            Kontent studiyasi
          </h1>
          <p className="mt-2 max-w-[520px] text-[12.5px] leading-relaxed text-ink-mute lg:mt-3 lg:text-[13.5px]">
            Bitta post yozing — u saytdagi Yangiliklar bo‘limiga tushadi va Telegram
            kanalga yuboriladi.
          </p>
        </div>
        <span
          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[10.5px] font-semibold ${
            endpoint ? "bg-brand-50 text-brand-700" : "bg-amber-50 text-amber-700"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${endpoint ? "bg-brand" : "bg-amber-500"}`} />
          {endpoint ? "Bot ulangan" : "Demo rejim"}
        </span>
      </div>

      <div className={`${embedded ? "" : "mt-7 "}grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-start`}>
        {/* Composer */}
        <section className="rounded-[28px] border border-black/[0.06] bg-white p-5 shadow-card lg:p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <PenLine size={15} />
            </span>
            <h2 className="text-[14px] font-bold tracking-[-0.02em]">Yangi post</h2>
            {publishedId && (
              <span className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600">
                <Check size={12} /> Saytda
              </span>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <Field label="Sarlavha" hint={`${title.length}/90`}>
              <input
                value={title}
                maxLength={90}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Masalan: Qishki Samarqand — yangi sana"
                className={inputClass}
              />
            </Field>

            <Field label="Matn" hint={`${body.length}/600`}>
              <textarea
                value={body}
                maxLength={600}
                rows={5}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Nima yangilik? Kim uchun? Qachon jo‘naydi?"
                className={`${inputClass} resize-none leading-relaxed`}
              />
            </Field>

            <div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                <ImageIcon size={12} /> Rasm
              </span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {photos.map((photo) => {
                  const active = image === photo.src;
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setImage(photo.src)}
                      aria-label={photo.label}
                      aria-pressed={active}
                      className={`relative aspect-square overflow-hidden rounded-[14px] ring-2 transition ${
                        active ? "ring-brand" : "ring-transparent hover:ring-black/10"
                      }`}
                    >
                      <SmartImage src={photo.src} alt={photo.label} className="absolute inset-0" />
                      {active && (
                        <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
                          <Check size={10} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Yo‘nalish">
                <select
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  className={`${inputClass} appearance-none`}
                >
                  {destinations.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.city}, {item.country}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Teg">
                <select
                  value={tag}
                  onChange={(event) => setTag(event.target.value)}
                  className={`${inputClass} appearance-none`}
                >
                  {tags.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="rounded-[18px] border border-black/[0.06] bg-shell/60 p-4">
              <div className="flex items-center gap-2">
                <Settings2 size={13} className="text-ink-mute" />
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                  Kanal
                </p>
                <a
                  href={`https://t.me/${channel.handle.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-700 hover:underline"
                >
                  ochish <ArrowUpRight size={11} />
                </a>
              </div>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <input
                  value={channel.title}
                  onChange={(event) => setChannel({ title: event.target.value })}
                  aria-label="Kanal nomi"
                  className={inputClass}
                />
                <div className="relative">
                  <Link2
                    size={13}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute"
                  />
                  <input
                    value={channel.handle}
                    onChange={(event) =>
                      setChannel({
                        handle: event.target.value.startsWith("@")
                          ? event.target.value
                          : `@${event.target.value}`,
                      })
                    }
                    aria-label="Kanal manzili"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={publishChannel}
              disabled={!ready || busy}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-[12.5px] font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={15} />
              {busy ? "Yuborilmoqda…" : "Sayt va kanalga chiqarish"}
            </button>
            <button
              type="button"
              onClick={publishSite}
              disabled={!ready}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-black/10 px-5 text-[12.5px] font-semibold transition hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Faqat saytga
            </button>
          </div>

          {note && (
            <div
              className={`mt-3 flex items-start gap-2 rounded-[14px] px-3.5 py-3 text-[11px] leading-relaxed ${
                note.kind === "ok"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {note.kind === "ok" ? (
                <Check size={14} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
              )}
              <span>
                {note.text}{" "}
                <Link to="/news" className="font-semibold underline underline-offset-2">
                  Yangiliklar
                </Link>
              </span>
            </div>
          )}

          {publishedId && (
            <button
              type="button"
              onClick={resetForm}
              className="mt-3 text-[11.5px] font-semibold text-ink-mute underline decoration-ink/20 underline-offset-4 hover:text-ink"
            >
              Yangi post yozish
            </button>
          )}
        </section>

        {/* Preview */}
        <aside className="lg:sticky lg:top-[96px]">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-bold tracking-[-0.02em]">Ko‘rinishi</h2>
            <div className="flex rounded-full bg-white p-1 ring-line">
              {[
                { id: "telegram", label: "Telegram" },
                { id: "site", label: "Sayt" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreview(item.id)}
                  className={`h-8 rounded-full px-3 text-[10.5px] font-semibold transition ${
                    preview === item.id ? "bg-ink text-white" : "text-ink-mute"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3">
            {preview === "telegram" ? (
              <TelegramPreview draft={draft} />
            ) : (
              <SitePreview draft={draft} />
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-[16px] bg-white p-3 text-[10.5px] leading-relaxed text-ink-mute ring-line">
            <Send size={13} className="shrink-0 text-brand" />
            {endpoint ? (
              <span>Bot orqali {channel.handle} kanaliga yuboriladi.</span>
            ) : (
              <span>
                Bot tokeni yo‘q: xabar nusxalanadi va Telegram oynasi ochiladi. Ulash
                yo‘li README’da.
              </span>
            )}
          </div>
        </aside>
      </div>

      {/* Published */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-bold tracking-[-0.03em]">Chiqarilgan postlar</h2>
            <p className="mt-1 text-[11px] text-ink-mute">
              {posts.length} post · {count} tasi kanalda
            </p>
          </div>
          <Link
            to="/news"
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-700 hover:underline"
          >
            Yangiliklar <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="mt-3 overflow-hidden rounded-[24px] border border-black/[0.06] bg-white">
          {posts.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12px] text-ink-mute">
              Hozircha post yo‘q — yuqoridagi forma bilan boshlang.
            </p>
          ) : (
            posts.map((post, index) => (
              <div
                key={post.id}
                className={`flex items-center gap-3 px-4 py-3.5 ${
                  index ? "border-t border-black/[0.06]" : ""
                }`}
              >
                <SmartImage
                  src={post.image}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-[12px]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold">{post.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[10px] text-ink-mute">
                    {formatDate(post.createdAt)}
                    <span className="h-1 w-1 rounded-full bg-ink-mute/60" />
                    <span
                      className={
                        post.status === "channel" ? "text-brand-700" : "text-ink-mute"
                      }
                    >
                      {post.status === "channel" ? "Sayt + kanal" : "Faqat sayt"}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removePost(post.id)}
                  aria-label={`${post.title} postini o‘chirish`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-mute transition hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
