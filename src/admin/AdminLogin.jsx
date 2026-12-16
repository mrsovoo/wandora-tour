import { useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import Logo from "../components/Logo";
import { useApp } from "../store/AppContext";

export default function AdminLogin() {
  const { loginAdmin } = useApp();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await loginAdmin(login, password);
    if (!result.ok) setError(result.error);
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-shell">
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-5 pb-10 pt-[max(28px,env(safe-area-inset-top))] lg:justify-center">
        <div className="flex items-center justify-between">
          <Logo />
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute transition hover:text-ink"
          >
            <ArrowLeft size={13} /> Saytga
          </a>
        </div>

        <div className="mt-10 lg:mt-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white">
            <ShieldCheck size={11} /> Admin panel
          </span>
          <h1 className="mt-4 text-[30px] font-bold leading-[1.05] tracking-[-0.045em]">
            Boshqaruv paneliga kirish
          </h1>
          <p className="mt-2 max-w-[330px] text-[12.5px] leading-relaxed text-ink-mute">
            Arizalar, mijozlar va kanal postlarini shu yerdan boshqarasiz.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="mt-6 rounded-[26px] border border-black/[0.05] bg-white p-5 shadow-card"
        >
          <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
              Login
            </span>
            <span className="mt-2 flex h-12 items-center gap-2.5 rounded-[14px] border border-black/[0.08] px-3.5 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10">
              <Mail size={15} className="text-ink-mute" />
              <input
                value={login}
                onChange={(event) => {
                  setLogin(event.target.value);
                  setError("");
                }}
                type="text"
                autoCapitalize="none"
                autoComplete="username"
                placeholder="login"
                className="h-full w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-ink-mute/70"
              />
            </span>
          </label>

          <label className="mt-3 block">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
              Parol
            </span>
            <span className="mt-2 flex h-12 items-center gap-2.5 rounded-[14px] border border-black/[0.08] px-3.5 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10">
              <Lock size={15} className="text-ink-mute" />
              <input
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-full w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-ink-mute/70"
              />
              <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                className="text-[10px] font-semibold text-ink-mute transition hover:text-ink"
              >
                {visible ? "Yashirish" : "Ko‘rsatish"}
              </button>
            </span>
          </label>

          {error && <p className="mt-2 text-[11px] text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-4 flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : null}
            {busy ? "Tekshirilmoqda…" : "Kirish"} {busy ? null : <ArrowRight size={15} />}
          </button>

        </form>

      </div>
    </div>
  );
}
