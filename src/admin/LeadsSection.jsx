import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Inbox,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { fetchLeads, removeLead, saveStudioKey, studioKey, updateLeadStatus } from "../lib/reelsApi";

const STATUS_META = {
  new: { label: "Yangi", tone: "bg-brand-50 text-brand-800 ring-brand/20" },
  contacted: { label: "Aloqada", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  won: { label: "Sotildi", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  lost: { label: "Yo‘qotildi", tone: "bg-shell text-ink-mute ring-ink/10" },
};

function when(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function csv(leads) {
  const head = ["Sana", "Ism", "Telefon", "Telegram", "Manba", "Qiziqish", "Xabar", "Holat"];
  const rows = leads.map((lead) => [
    lead.createdAt,
    lead.name,
    lead.phone,
    lead.username,
    lead.source,
    lead.interest || "",
    (lead.message || "").replace(/\s+/g, " "),
    STATUS_META[lead.status]?.label || lead.status,
  ]);
  return [head, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(";"))
    .join("\n");
}

/**
 * Lidlar bo‘limi: sayt formasi va tashqi lid-botlardan kelgan kontaktlar.
 * Ma’lumot `leads` jadvalidan (`/api/leads`), STUDIO_KEY bilan himoyalangan.
 */
export default function LeadsSection() {
  const [state, setState] = useState({ leads: [], counts: {} });
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyDraft, setKeyDraft] = useState(studioKey());
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchLeads({ limit: 200, status, q: appliedQuery });
      setState({ leads: data.leads || [], counts: data.counts || {} });
    } catch (problem) {
      setError(
        problem.code === "studio_key_required"
          ? "STUDIO_KEY kerak — pastda kiriting (Vercel → Environment Variables)."
          : problem.message || "Yuklab bo‘lmadi"
      );
    } finally {
      setLoading(false);
    }
  }, [status, appliedQuery]);

  useEffect(() => {
    load();
  }, [load]);

  const leads = state.leads;
  const counts = state.counts;

  async function changeStatus(lead, next) {
    setBusyId(lead.id);
    // Optimistik: ro‘yxatni darhol yangilaymiz.
    setState((current) => ({
      ...current,
      leads: current.leads.map((item) => (item.id === lead.id ? { ...item, status: next } : item)),
    }));
    try {
      await updateLeadStatus(lead.id, next);
      load();
    } catch (problem) {
      setError(problem.message || "Holatni saqlab bo‘lmadi");
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(lead) {
    if (!window.confirm(`${lead.name || lead.phone} lidini o‘chirasizmi?`)) return;
    setBusyId(lead.id);
    try {
      await removeLead(lead.id);
      load();
    } catch (problem) {
      setError(problem.message || "O‘chirib bo‘lmadi");
    } finally {
      setBusyId(null);
    }
  }

  function exportCsv() {
    const blob = new Blob([`\uFEFF${csv(leads)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wandora-lidlar-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const chips = useMemo(
    () => [
      { key: "", label: "Hammasi", value: counts.all ?? leads.length },
      { key: "new", label: "Yangi", value: counts.new ?? 0 },
      { key: "contacted", label: "Aloqada", value: counts.contacted ?? 0 },
      { key: "won", label: "Sotildi", value: counts.won ?? 0 },
      { key: "lost", label: "Yo‘qotildi", value: counts.lost ?? 0 },
    ],
    [counts, leads.length]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-mute">— Lidlar</p>
          <h1 className="mt-1.5 text-[26px] font-bold tracking-[-0.04em]">Kelgan so‘rovlar</h1>
          <p className="mt-1 text-[12px] text-ink-mute">
            Sayt formasi va tashqi lid-botlar shu yerga tushadi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 text-[11.5px] font-semibold"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            Yangilash
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!leads.length}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white disabled:opacity-40"
          >
            <Download size={14} /> CSV
          </button>
        </div>
      </div>

      <details className="rounded-[18px] border border-black/[0.06] bg-white px-4 py-3 text-[11.5px] leading-relaxed text-ink-soft">
        <summary className="cursor-pointer text-[11.5px] font-semibold text-ink">
          Botlardan avtomatik qabul qilish — qanday ulayman?
        </summary>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4">
          <li>
            <b>Avtomatik:</b> lid-bot xabar yuboradigan guruhga <b>@wandoratour_bot</b> ni admin qilib
            qo‘shing va o‘sha guruhda <code className="rounded bg-shell px-1">/lidlar</code> deb yozing.
            Shundan keyin har bir kontakt o‘zi saqlanadi.
          </li>
          <li>
            <b>Forward:</b> lid xabarini botga bir marta forward qiling — bot telefon/@username ni
            ajratib oladi.
          </li>
          <li>
            <b>Vebhook:</b> tashqi bot <code className="rounded bg-shell px-1">POST /api/leads</code> ga
            <code className="rounded bg-shell px-1">x-lead-token</code> bilan yozadi (token Vercel’da
            <code className="rounded bg-shell px-1">LEAD_INTAKE_TOKEN</code>).
          </li>
        </ol>
      </details>

      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => (
          <button
            key={chip.key || "all"}
            type="button"
            onClick={() => setStatus(chip.key)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-semibold transition ${
              status === chip.key
                ? "bg-ink text-white"
                : "border border-black/[0.08] bg-white text-ink-mute hover:text-ink"
            }`}
          >
            {chip.label}
            <span className={`tabular-nums ${status === chip.key ? "text-white/60" : "text-ink-mute"}`}>
              {chip.value}
            </span>
          </button>
        ))}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setAppliedQuery(query.trim());
          }}
          className="ml-auto flex h-9 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3"
        >
          <Search size={13} className="text-ink-mute" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ism, telefon, matn"
            className="h-full w-[150px] bg-transparent text-[11.5px] outline-none"
          />
        </form>
      </div>

      {error && (
        <div className="rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] text-amber-900">
          {error}
          {error.includes("STUDIO_KEY") && (
            <div className="mt-2 flex items-center gap-2">
              <input
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
                placeholder="STUDIO_KEY"
                className="h-9 flex-1 rounded-full border border-amber-300 bg-white px-3 text-[11.5px] outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  saveStudioKey(keyDraft.trim());
                  load();
                }}
                className="h-9 shrink-0 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
              >
                Saqlash
              </button>
            </div>
          )}
        </div>
      )}

      {!error && loading && !leads.length && (
        <div className="rounded-[22px] border border-black/[0.06] bg-white px-5 py-16 text-center">
          <Loader2 size={20} className="mx-auto animate-spin text-ink-mute" />
          <p className="mt-3 text-[12px] text-ink-mute">Yuklanmoqda…</p>
        </div>
      )}

      {!loading && !leads.length && !error && (
        <div className="rounded-[22px] border border-dashed border-ink/15 bg-white px-5 py-16 text-center">
          <Inbox size={22} className="mx-auto text-brand" />
          <p className="mt-3 text-[14px] font-bold">Hozircha lid yo‘q</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-mute">
            Lid-botni <code className="rounded bg-shell px-1">POST /api/leads</code> manziliga
            ulang — kontaktlar shu yerda paydo bo‘ladi.
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {leads.map((lead) => {
          const meta = STATUS_META[lead.status] || STATUS_META.new;
          return (
            <div
              key={lead.id}
              className="rounded-[20px] border border-black/[0.06] bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-bold">{lead.name || "Ismsiz"}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] ring-1 ${meta.tone}`}
                    >
                      {meta.label}
                    </span>
                    <span className="rounded-full bg-shell px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-mute">
                      {lead.source}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-ink-soft">
                    {lead.phone && (
                      <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 font-semibold">
                        <Phone size={11} /> {lead.phone}
                      </a>
                    )}
                    {lead.username && (
                      <a
                        href={`https://t.me/${lead.username.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold"
                      >
                        <Send size={11} /> @{lead.username.replace(/^@/, "")}
                      </a>
                    )}
                    <span className="text-ink-mute">{when(lead.createdAt)}</span>
                  </div>
                  {lead.interest && (
                    <p className="mt-1.5 text-[11.5px] font-semibold">Qiziqish: {lead.interest}</p>
                  )}
                  {lead.message && (
                    <p className="mt-1 max-w-[640px] text-[11.5px] leading-relaxed text-ink-mute">
                      {lead.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {Object.entries(STATUS_META).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => changeStatus(lead, key)}
                      disabled={busyId === lead.id || lead.status === key}
                      className={`h-8 rounded-full px-2.5 text-[10.5px] font-semibold transition ${
                        lead.status === key
                          ? "bg-ink text-white"
                          : "border border-black/[0.08] bg-white text-ink-mute hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => remove(lead)}
                    disabled={busyId === lead.id}
                    aria-label="O‘chirish"
                    className="grid h-8 w-8 place-items-center rounded-full text-ink-mute transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
