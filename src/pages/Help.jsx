import { Link } from "react-router-dom";
import { ArrowUpRight, CreditCard, FileText, ShieldCheck } from "lucide-react";
import PageShell, { FaqList, Prose, Section } from "../components/PageShell";
import QuickContact from "../components/QuickContact";
import { company } from "../data/company";
import { cancellationPolicy, faq } from "../data/trip";

const steps = [
  {
    n: "01",
    title: "Ariza",
    text: "Sahifadagi «Ariza qoldirish» tugmasini bosing — ism, telefon va sanani qoldirasiz. Xabarnoma menejerga darhol tushadi.",
  },
  {
    n: "02",
    title: "Tasdiqlash",
    text: "Menejer 24 soat ichida qo‘ng‘iroq qiladi: joy bor-yo‘qligini aytadi va to‘liq dastur hamda yakuniy summani yuboradi.",
  },
  {
    n: "03",
    title: "To‘lov va shartnoma",
    text: "Shartnoma imzolanadi. Joyni ushlab turish uchun 20% depozit yetarli, qolgani safardan 14 kun oldin.",
  },
];

export default function Help() {
  return (
    <PageShell
      pageTitle="Yordam markazi"
      eyebrow="Yordam markazi"
      title="Bron, to‘lov va sug‘urta — bir joyda."
      lead="Eng ko‘p so‘raladigan savollar, shartlar va tezkor aloqa. Javob topilmasa — Telegram’da yozing, ish soatlarida 10 daqiqada javob beramiz."
    >
      <Section title="Tezkor aloqa" hint={company.workHours}>
        <QuickContact context="yordam" />
        <Prose>
          <p>
            Telegram — eng tez kanal. Telefon raqami va ofis manzili to‘ldirilishi bilan shu
            yerda paydo bo‘ladi (hozircha Telegram va pochta orqali bog‘lanamiz).
          </p>
        </Prose>
      </Section>

      <Section title="Bron qanday ishlaydi" id="bron">
        <div className="grid gap-3 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="rounded-[20px] bg-shell p-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700">
                {step.n}
              </span>
              <p className="mt-2 text-[13px] font-bold">{step.title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-mute">{step.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="To‘lov" id="tolov">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-[18px] border border-black/[0.06] p-3.5">
            <CreditCard size={16} className="mt-0.5 shrink-0 text-brand-700" />
            <div>
              <p className="text-[12px] font-bold">Bank kartasi</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-mute">
                Visa / Mastercard — menejer yuborgan havola orqali.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-[18px] border border-black/[0.06] p-3.5">
            <FileText size={16} className="mt-0.5 shrink-0 text-brand-700" />
            <div>
              <p className="text-[12px] font-bold">Bank o‘tkazmasi</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-mute">
                Yuridik shaxs uchun hisob-faktura bilan.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-[18px] border border-black/[0.06] p-3.5">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand-700" />
            <div>
              <p className="text-[12px] font-bold">Depozit 20%</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-mute">
                Joyni ushlab turish uchun, qolgani safardan 14 kun oldin.
              </p>
            </div>
          </div>
        </div>
        <Prose>
          <p>
            Onlayn to‘lov (Payme, Click, Uzum) keyingi bosqichda ulanadi — hozir to‘lov
            menejer tasdiqlagandan keyin, shartnoma asosida olinadi. Yashirin to‘lov yo‘q:
            yakuniy summa arizani tasdiqlashda yozma ravishda aytiladi.
          </p>
        </Prose>
      </Section>

      <Section title="Bekor qilish shartlari" id="bekor">
        <div className="overflow-hidden rounded-[18px] border border-black/[0.06]">
          {cancellationPolicy.map((row, index) => (
            <div
              key={row.when}
              className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 text-[11.5px] ${
                index % 2 ? "bg-shell" : "bg-white"
              }`}
            >
              <span className="font-semibold">{row.when}</span>
              <span className="text-ink-mute">{row.what}</span>
            </div>
          ))}
        </div>
        <Prose>
          <p>
            Kuch majeure (tabiiy ofat, chegaralar yopilishi, aviakompaniya reysni bekor
            qilishi) holatida summa to‘liq qaytariladi yoki safar boshqa sanaga o‘tkaziladi.
          </p>
        </Prose>
      </Section>

      <Section title="Sug‘urta va viza" id="sugurta">
        <Prose>
          <p>
            <b>Sug‘urta.</b> Majburiy emas, lekin tavsiya qilamiz — tibbiy xarajatlar,
            bagaj yo‘qolishi va reys kechikishini qoplaydigan polis safar narxiga qo‘shib
            rasmiylashtiriladi.
          </p>
          <p>
            <b>Viza.</b> O‘zbekiston pasporti uchun ko‘p yo‘nalishlar vizasiz. Viza kerak
            bo‘lgan mamlakatlarda taklifnoma, anketa va konsullik yig‘imi bo‘yicha
            yo‘riqnomani menejer yuboradi. Pasport amal qilish muddati safardan keyin
            kamida 6 oy bo‘lishi kerak.
          </p>
        </Prose>
      </Section>

      <Section title="Ko‘p so‘raladigan savollar">
        <FaqList items={faq} />
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            to="/boglanish"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
          >
            Bog‘lanish <ArrowUpRight size={14} />
          </Link>
          <Link
            to="/shartlar"
            className="inline-flex h-10 items-center rounded-full bg-shell px-4 text-[11.5px] font-semibold"
          >
            Ommaviy oferta
          </Link>
        </div>
      </Section>
    </PageShell>
  );
}
