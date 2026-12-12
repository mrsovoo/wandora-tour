import { useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import Logo from "../components/Logo";
import { DEFAULT_ADMIN, useApp } from "../store/AppContext";

export default function AdminLogin() {
  const { loginAdmin } = useApp();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);

  function submit(event) {
    event.preventDefault();
    const result = loginAdmin(login, password);
    if (!result.ok) setError(result.error);
  }

  function fillDemo() {
    setLogin(DEFAULT_ADMIN.login);
    setPassword(DEFAULT_ADMIN.password);
    setError("");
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
                placeholder="demo"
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
            className="mt-4 flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-700"
          >
            Kirish <ArrowRight size={15} />
          </button>

          <button
            type="button"
            onClick={fillDemo}
            className="mt-2 flex w-full items-center justify-center gap-1.5 text-[10.5px] font-semibold text-ink-mute transition hover:text-ink"
          >
            <KeyRound size={12} /> Demo hisob bilan to‘ldirish
          </button>
        </form>

        <div className="mt-4 rounded-[16px] border border-dashed border-brand/25 bg-brand-50/60 px-4 py-3 text-[10.5px] leading-relaxed text-brand-800">
          <b className="font-bold">Boshlang‘ich:</b> {DEFAULT_ADMIN.login} · {DEFAULT_ADMIN.password}
            <span className="block text-brand-800/80">Login va parolni panel ichida — Sozlamalar → «Admin hisobi» — o‘zgartirasiz.</span>
          <span className="mt-1 block text-brand-800/70">
            Ishlab chiqarishda bu ekran haqiqiy API + 2FA bilan almashtiriladi.
          </span>
        </div>
      </div>
    </div>
  );
}
