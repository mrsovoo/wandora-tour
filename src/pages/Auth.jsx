import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Mail, Phone, ShieldCheck, UserRound, X } from "lucide-react";
import Logo from "../components/Logo";
import SmartImage from "../components/SmartImage";
import usePageTitle from "../hooks/usePageTitle";
import { formatPhone, normalizePhone, phoneComplete, useApp } from "../store/AppContext";

const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

function Field({ icon: Icon, label, hint, children }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
          {label}
        </span>
        {hint && <span className="text-[10px] text-ink-mute">{hint}</span>}
      </span>
      <span className="mt-2 flex h-12 items-center gap-2.5 rounded-[16px] border border-black/[0.08] bg-white px-4 transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10">
        {Icon && <Icon size={15} className="shrink-0 text-ink-mute" />}
        {children}
      </span>
    </label>
  );
}

const inputClass =
  "h-full w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-ink-mute/70";

function CodeInput({ value, onChange }) {
  const refs = useRef([]);
  const digits = value.split("");

  function setDigit(index, digit) {
    const next = value.split("");
    next[index] = digit;
    onChange(next.join("").slice(0, 6));
    if (digit && index < 5) refs.current[index + 1]?.focus();
  }

  return (
    <div className="flex justify-between gap-2">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <input
          key={index}
          ref={(node) => (refs.current[index] = node)}
          value={digits[index] || ""}
          onChange={(event) => setDigit(index, event.target.value.replace(/\D/g, "").slice(-1))}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digits[index] && index > 0) {
              refs.current[index - 1]?.focus();
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!pasted) return;
            onChange(pasted);
            refs.current[Math.min(pasted.length, 5)]?.focus();
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={`Kod raqami ${index + 1}`}
          className="h-[58px] w-full rounded-[16px] border border-black/[0.08] bg-white text-center text-[20px] font-bold text-ink outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
        />
      ))}
    </div>
  );
}

export default function Auth() {
  usePageTitle("Kirish");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, requestCode, verifyCode, logout, pending } = useApp();
  const from = location.state?.from || "/profile";

  const [step, setStep] = useState("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (step !== "code" || seconds <= 0) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [step, seconds]);

  function validate() {
    const next = {};
    if (name.trim().length < 2) next.name = "Ismingizni kiriting.";
    if (!emailOk(email)) next.email = "To‘g‘ri email kiriting.";
    if (!phoneComplete(phone)) next.phone = "Telefon raqam 9 xonali bo‘lishi kerak.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function sendCode(event) {
    event?.preventDefault();
    if (!validate()) return;
    const { code: generated } = requestCode({ name, email, phone });
    setDemoCode(generated);
    setCode("");
    setStep("code");
    setSeconds(45);
    setNotice("");
  }

  function confirm(event) {
    event.preventDefault();
    const result = verifyCode(code);
    if (!result.ok) {
      setNotice(result.error);
      return;
    }
    navigate(from, { replace: true });
  }

  if (user) {
    const badge = user.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 py-14 text-center lg:bg-paper">
        <Logo />
        <div className="mt-7 w-full max-w-[420px] rounded-[28px] border border-black/[0.05] bg-white p-6 shadow-card">
          <span className="mx-auto grid h-[68px] w-[68px] place-items-center rounded-full bg-brand text-[21px] font-bold text-white">
            {badge}
          </span>
          <h1 className="mt-4 text-[20px] font-bold tracking-[-0.03em]">
            Siz allaqachon kirgansiz
          </h1>
          <p className="mt-1.5 text-[12.5px] font-semibold">{user.name}</p>
          <p className="mt-0.5 text-[11px] text-ink-mute">{user.email}</p>
          <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <Check size={11} /> {formatPhone(user.phone)} tasdiqlangan
          </span>
          <div className="mt-5 space-y-2">
            <Link
              to="/profile"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand text-[12.5px] font-semibold text-white transition hover:bg-brand-700"
            >
              Profilga o‘tish <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="h-10 w-full rounded-full text-[11.5px] font-semibold text-ink-mute transition hover:bg-shell hover:text-ink"
            >
              Chiqish
            </button>
          </div>
        </div>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute transition hover:text-ink"
        >
          <ArrowLeft size={13} /> Bosh sahifaga qaytish
        </Link>
      </div>
    );
  }

  const form = (
    <div className="w-full">
      {step === "form" ? (
        <form onSubmit={sendCode} className="mt-6 space-y-4">
          <Field icon={UserRound} label="Ism" hint={pending?.returning ? "" : "Pasportdagidek"}>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ism Familiya"
              autoComplete="name"
              className={inputClass}
            />
          </Field>
          {errors.name && <p className="-mt-2 text-[11px] text-red-500">{errors.name}</p>}

          <Field icon={Mail} label="Email">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="siz@misol.uz"
              type="email"
              inputMode="email"
              autoComplete="email"
              className={inputClass}
            />
          </Field>
          {errors.email && <p className="-mt-2 text-[11px] text-red-500">{errors.email}</p>}

          <Field icon={Phone} label="Telefon" hint="+998">
            <input
              value={formatPhone(phone).replace("+998 ", "")}
              onChange={(event) => setPhone(normalizePhone(event.target.value))}
              placeholder="90 123 45 67"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={`${inputClass} tracking-[0.02em]`}
            />
          </Field>
          {errors.phone && <p className="-mt-2 text-[11px] text-red-500">{errors.phone}</p>}

          <button
            type="submit"
            className="mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[13px] font-semibold text-white shadow-[0_16px_30px_-16px_rgba(10,127,224,0.9)] transition hover:bg-brand-700"
          >
            Kodni yuborish <ArrowRight size={16} />
          </button>

          <p className="pt-1 text-center text-[10.5px] leading-relaxed text-ink-mute">
            Davom etish bilan siz xizmat shartlari va maxfiylik siyosatiga
            rozilik bildirasiz.
          </p>
        </form>
      ) : (
        <form onSubmit={confirm} className="mt-6">
          <button
            type="button"
            onClick={() => setStep("form")}
            className="mb-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-mute transition hover:text-ink"
          >
            <ArrowLeft size={13} /> Raqamni o‘zgartirish
          </button>

          <p className="text-[12.5px] leading-relaxed text-ink-mute">
            6 xonali tasdiqlash kodi{" "}
            <span className="whitespace-nowrap font-semibold text-ink">
              {formatPhone(phone)}
            </span>{" "}
            raqamiga
            yuborildi.
          </p>

          <div className="mt-4">
            <CodeInput value={code} onChange={setCode} />
          </div>

          {notice && <p className="mt-2 text-[11px] text-red-500">{notice}</p>}

          {demoCode && (
            <div className="mt-4 flex items-center gap-2 rounded-[14px] bg-brand-50 px-3.5 py-3 text-[11px] leading-relaxed text-brand-800">
              <ShieldCheck size={14} className="shrink-0" />
              <span>
                SMS hali ulanmagan — tasdiqlash kodi shu yerda:{" "}
                <b className="font-bold tracking-[0.12em]">{demoCode}</b>
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={code.length !== 6}
            className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[13px] font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Tasdiqlash va kirish <Check size={16} />
          </button>

          <button
            type="button"
            onClick={sendCode}
            disabled={seconds > 0}
            className="mt-3 w-full text-center text-[11.5px] font-semibold text-ink-mute transition hover:text-ink disabled:opacity-50"
          >
            {seconds > 0 ? `Qayta yuborish · 0:${String(seconds).padStart(2, "0")}` : "Kodni qayta yuborish"}
          </button>
        </form>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <div className="mx-auto w-full max-w-[480px] px-5 pt-[max(20px,env(safe-area-inset-top))] sm:max-w-[640px] md:max-w-[680px]">
          <div className="flex items-center justify-between">
            <Logo />
            <Link
              to="/"
              aria-label="Yopish"
              className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink-mute ring-line"
            >
              <X size={17} />
            </Link>
          </div>

          <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
            — Hisobingiz
          </p>
          <h1 className="mt-2 text-[27px] font-bold leading-[1.05] tracking-[-0.045em]">
            {step === "form" ? "Kiring yoki ro‘yxatdan o‘ting" : "Telefonni tasdiqlang"}
          </h1>
          <p className="mt-2 max-w-[340px] text-[12.5px] leading-relaxed text-ink-mute">
            {step === "form"
              ? "Email va telefon raqamingizni tasdiqlang — arizalaringiz shu hisobda saqlanadi."
              : "Kod bir martalik. Uni hech kimga bermang."}
          </p>

          <div className="mt-6 rounded-[26px] border border-black/[0.05] bg-white p-5 shadow-card">
            {form}
          </div>

          <div className="mt-4 flex items-center gap-2 px-1 text-[10.5px] leading-relaxed text-ink-mute">
            <ShieldCheck size={14} className="shrink-0 text-brand" />
            Ma’lumotlaringiz faqat ariza va aloqa uchun ishlatiladi.
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden min-h-[calc(100vh-80px)] lg:grid lg:grid-cols-[1.05fr_1fr]">
        <section className="relative m-6 overflow-hidden rounded-[36px] bg-ink">
          <SmartImage
            src="/images/bali-temple.jpg"
            alt="Bali ibodatxonasi"
            className="absolute inset-0"
            imgClassName="opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
          <div className="relative flex h-full flex-col justify-between p-12">
            <Logo tone="light" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                — Wandora Tour
              </p>
              <h2 className="mt-4 max-w-[440px] text-[40px] font-bold leading-[1.02] tracking-[-0.045em] text-white">
                Har bir sayohat bitta arizadan boshlanadi.
              </h2>
              <ul className="mt-6 space-y-2.5 text-[12.5px] text-white/70">
                {[
                  "Ariza yuboring — admin 24 soat ichida qo‘ng‘iroq qiladi",
                  "Kichik guruhlar, mahalliy gidlar, shoshilmas marshrutlar",
                  "Tasdiqlangandan keyin to‘lov va hujjatlar shu hisobda",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Check size={10} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-[420px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              — Hisobingiz
            </p>
            <h1 className="mt-2 text-[34px] font-bold leading-[1.05] tracking-[-0.045em]">
              {step === "form" ? "Kiring yoki ro‘yxatdan o‘ting" : "Telefonni tasdiqlang"}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-mute">
              {step === "form"
                ? "Email, ism va telefon — uch qadamda hisobingiz tayyor."
                : "6 xonali kodni kiriting."}
            </p>
            {form}
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-mute hover:text-ink"
            >
              <ArrowLeft size={13} /> Bosh sahifaga qaytish
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
