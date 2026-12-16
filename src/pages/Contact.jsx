import { Clock3, Mail, MapPin, Phone, Send } from "lucide-react";
import PageShell, { Prose, Section } from "../components/PageShell";
import CurrencyToggle from "../components/CurrencyToggle";
import { company, legalLines } from "../data/company";

export default function Contact() {
  const rows = [
    company.phone && { icon: Phone, label: "Telefon", value: company.phone, href: `tel:${company.phone.replace(/[^\d+]/g, "")}` },
    company.email && { icon: Mail, label: "Pochta", value: company.email, href: `mailto:${company.email}` },
    {
      icon: Send,
      label: "Telegram kanal",
      value: company.telegramChannelHandle,
      href: company.telegramChannel,
    },
    {
      icon: Send,
      label: "Bot (tezkor savol)",
      value: company.telegramBotHandle,
      href: company.telegramBot,
    },
  ].filter(Boolean);

  return (
    <PageShell
      pageTitle="Bog‘lanish"
      eyebrow="Aloqa"
      title="Savolingiz bormi? Yozing — javob beramiz."
      lead="Forma to‘ldirish shart emas: Telegram, telefon yoki pochta. Ish soatlarida 10 daqiqada javob beramiz."
    >
      <Section title="Bog‘lanish" hint={company.workHours}>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {rows.map(({ icon: Icon, label, value, href }) => (
            <a
              key={label}
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
              className="flex items-center gap-3 rounded-[18px] border border-black/[0.06] p-3.5 transition hover:border-ink/25 hover:bg-shell/60"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Icon size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink-mute">
                  {label}
                </span>
                <span className="block truncate text-[12.5px] font-semibold">{value}</span>
              </span>
            </a>
          ))}
        </div>
      </Section>

      <Section title="Ofis" id="ofis">
        {company.address ? (
          <div className="flex items-start gap-3">
            <MapPin size={16} className="mt-0.5 shrink-0 text-brand-700" />
            <div>
              <p className="text-[12.5px] font-semibold">{company.address}</p>
              {company.mapUrl && (
                <a
                  href={company.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-[11.5px] font-semibold underline decoration-ink/30 underline-offset-4"
                >
                  Xaritada ochish
                </a>
              )}
            </div>
          </div>
        ) : (
          <Prose>
            <p>
              Ofis manzili hozircha saytda ko‘rsatilmagan — uchrashuvni Telegram orqali
              kelishamiz. Toshkentdagi uchrashuvlar ish kunlari 10:00–18:00 oralig‘ida.
            </p>
          </Prose>
        )}
        <div className="flex items-center gap-2 rounded-[16px] bg-shell px-4 py-3 text-[11.5px] text-ink-soft">
          <Clock3 size={14} /> {company.workHours}
        </div>
      </Section>

      <Section title="Tez-tez kerak bo‘ladi">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={company.telegramChannel}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-white"
          >
            <Send size={14} /> Kanalga o‘tish
          </a>
          <a
            href={company.telegramBot}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11.5px] font-semibold ring-line"
          >
            Botga yozish
          </a>
          <div className="ml-auto flex items-center gap-2 text-[10.5px] text-ink-mute">
            Narx valyutasi <CurrencyToggle />
          </div>
        </div>
      </Section>

      {legalLines().length > 0 && (
        <Section title="Yuridik ma’lumotlar">
          <ul className="space-y-1.5 text-[12px] text-ink-soft">
            {legalLines().map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>
      )}
    </PageShell>
  );
}
