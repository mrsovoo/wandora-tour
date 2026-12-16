import { useEffect, useState } from "react";
import { Lock, LockOpen, ShieldCheck } from "lucide-react";

/**
 * Sozlamalar bo‘limi parol bilan qulflangan.
 *
 * Parolning o‘zi kod ichida ochiq turmaydi — faqat SHA-256 xeshi saqlanadi,
 * shuning uchun sayt kodini ko‘rgan odam parolni o‘qib ololmaydi.
 *
 * Ochilish holati `sessionStorage` da: brauzer oynasi yopilguncha bir marta
 * so‘raladi, har safar bezovta qilmaydi.
 */
const PASSWORD_HASH = "918b1c99ede304ddaf2911f775167d1e58107ecd323c4e85704d9cf85d931d5c";
const UNLOCK_KEY = "wandora:settings-unlock";

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function settingsUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function lockSettings() {
  try {
    sessionStorage.removeItem(UNLOCK_KEY);
  } catch {
    /* storage yo‘q — baribir sahifa yangilanadi */
  }
}

export default function SettingsGate({ children }) {
  const [open, setOpen] = useState(settingsUnlocked);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setOpen(settingsUnlocked());
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!password) return;
    setBusy(true);
    setError("");
    try {
      const hash = await sha256(password.trim());
      if (hash !== PASSWORD_HASH) {
        setError("Parol xato.");
        return;
      }
      try {
        sessionStorage.setItem(UNLOCK_KEY, "1");
      } catch {
        /* storage yo‘q bo‘lsa ham shu sessiyada ochiq qoladi */
      }
      setPassword("");
      setOpen(true);
    } catch {
      setError("Brauzer parolni tekshira olmadi. Sahifani yangilang.");
    } finally {
      setBusy(false);
    }
  }

  if (open) return children;

  return (
    <div className="max-w-[760px]">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-700">— Tizim</p>
      <h1 className="mt-1 text-[25px] font-bold tracking-[-0.04em] lg:text-[32px]">Sozlamalar</h1>

      <form
        onSubmit={submit}
        className="mt-4 rounded-[26px] border border-black/[0.05] bg-white p-5 shadow-card lg:p-6"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700">
          <Lock size={18} />
        </span>
        <h2 className="mt-3 text-[15px] font-bold tracking-[-0.02em]">Bo‘lim qulflangan</h2>
        <p className="mt-1 max-w-[420px] text-[11.5px] leading-relaxed text-ink-mute">
          Kanal, hisob va texnik sozlamalar faqat egasi uchun. Davom etish uchun parolni kiriting.
        </p>

        <label className="mt-4 block max-w-[340px]">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-mute">
            Parol
          </span>
          <span className="mt-2 flex h-12 items-center gap-2.5 rounded-[14px] border border-black/[0.08] px-3.5 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10">
            <ShieldCheck size={15} className="text-ink-mute" />
            <input
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-full w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-ink-mute/70"
            />
          </span>
        </label>

        {error ? <p className="mt-2 text-[11px] font-semibold text-red-500">{error}</p> : null}

        <button
          type="submit"
          disabled={busy || !password}
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-[12.5px] font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          <LockOpen size={15} /> Ochish
        </button>
      </form>
    </div>
  );
}
