import { Link } from "react-router-dom";
import { ArrowUpRight, Leaf, MapPin, Users } from "lucide-react";
import PageShell, { Prose, Section } from "../components/PageShell";
import QuickContact from "../components/QuickContact";
import SmartImage from "../components/SmartImage";
import { company, legalLines } from "../data/company";
import { destinations, tours } from "../data/travel";
import { useMoney } from "../lib/currency";

const values = [
  {
    icon: MapPin,
    title: "Doim mahalliy",
    text: "Har bir safarni o‘sha yerda yashaydigan odam olib boradi — skript emas, ovoz kuchaytirgich emas.",
  },
  {
    icon: Users,
    title: "Kichik guruhlar",
    text: "Ko‘pi bilan o‘n ikki kishi. Kichikroq avtobus, tinchroq dasturxon, yaxshiroq suhbat.",
  },
  {
    icon: Leaf,
    title: "Shoshilmasdan",
    text: "Kamroq to‘xtash, uzoqroq qolish. Beshta joyni suratga olishdan ko‘ra bittasini bilgan yaxshi.",
  },
];

export default function About() {
  const money = useMoney();
  const guides = destinations.slice(0, 4).map((destination) => ({
    ...destination.guide,
    city: destination.city,
    country: destination.country,
  }));
  const minPrice = Math.min(...destinations.map((item) => item.price));
  const legal = legalLines();

  return (
    <PageShell
      pageTitle="Biz haqimizda"
      eyebrow="Kompaniya"
      title="Wandora — shoshilmas sayohat ustaxonasi."
      lead={`${company.founded} yildan beri kichik guruhlarda, mahalliy gidlar bilan va ataylab bo‘sh qoldirilgan jadval bilan sayohat qilamiz.`}
    >
      <Section>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[18px] bg-shell p-4">
            <p className="text-[22px] font-extrabold tracking-[-0.03em]">{destinations.length}</p>
            <p className="mt-0.5 text-[11px] text-ink-mute">yo‘nalish</p>
          </div>
          <div className="rounded-[18px] bg-shell p-4">
            <p className="text-[22px] font-extrabold tracking-[-0.03em]">{tours.length}</p>
            <p className="mt-0.5 text-[11px] text-ink-mute">tayyor marshrut</p>
          </div>
          <div className="rounded-[18px] bg-shell p-4">
            <p className="text-[22px] font-extrabold tracking-[-0.03em]">{money(minPrice)}</p>
            <p className="mt-0.5 text-[11px] text-ink-mute">eng arzon safar narxi</p>
          </div>
        </div>
        <Prose>
          <p>
            Raqamlar katalogdan olinadi: saytda bo‘rttirilgan «28 mamlakat» yoki «120+
            marshrut» yozmaymiz. Hozir {destinations.length} yo‘nalish va {tours.length}{" "}
            marshrut bor — yangi yo‘nalish faqat sinov safaridan keyin qo‘shiladi.
          </p>
        </Prose>
      </Section>

      <Section title="Bizning hikoya" hint={`${company.founded} yildan`}>
        <Prose>
          <p>
            Wandora bir savoldan boshlandi: nega sayohat oxirida odam charchagan bo‘ladi,
            holbuki dam olishga ketgan? Sabab ko‘pincha joylarda emas — jadvalda. Besh
            kunda beshta shahar, har birida ikki soat va bitta surat.
          </p>
          <p>
            Shuning uchun marshrutni boshqacha tuzamiz: kamroq nuqta, uzoqroq qo‘nim, bir
            kuni umuman rejasiz. Guruh o‘n ikkidan oshmaydi, gid — o‘sha yerda yashaydigan
            odam. Shu tufayli safar «dastur» emas, esda qoladigan voqea bo‘lib qoladi.
          </p>
        </Prose>
      </Section>

      <Section title="Nega Wandora">
        <div className="grid gap-3 sm:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-[20px] border border-black/[0.06] p-4">
              <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-brand-50 text-brand-700">
                <Icon size={16} />
              </span>
              <p className="mt-3 text-[13px] font-bold">{title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-ink-mute">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Mahalliy gidlar" hint="Har safari o‘z gidi bilan" id="gidlar">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {guides.map((guide) => (
            <div
              key={`${guide.name}-${guide.city}`}
              className="flex items-center gap-3 rounded-[18px] border border-black/[0.06] p-3"
            >
              <SmartImage
                src={guide.image}
                alt={guide.name}
                className="h-11 w-11 shrink-0 rounded-full"
              />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold">{guide.name}</p>
                <p className="truncate text-[10.5px] text-ink-mute">
                  {guide.role} · {guide.city}
                </p>
              </div>
            </div>
          ))}
        </div>
        <Link
          to="/travelers"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11.5px] font-semibold ring-line transition hover:bg-shell"
        >
          Sayohatchilar tajribasi <ArrowUpRight size={14} />
        </Link>
      </Section>

      <Section title="Karyera" id="karyera">
        <Prose>
          <p>
            Guruhlarga gid, kontent muharriri va mijozlar bilan ishlash bo‘yicha mutaxassis
            izlayapmiz. Tajribadan ko‘ra — odamlarga qiziqish va yo‘lni bilish muhimroq.
          </p>
          <p>Rezyume va qisqa niyatingizni Telegram orqali yuboring.</p>
        </Prose>
        <QuickContact context="karyera" compact />
      </Section>

      <Section title="Yuridik ma’lumotlar">
        {legal.length ? (
          <ul className="space-y-1.5 text-[12px] text-ink-soft">
            {legal.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="text-[12px] leading-relaxed text-ink-mute">
            Yuridik nom, STIR va ofis manzili hozircha to‘ldirilmoqda — so‘rov bo‘yicha
            Telegram orqali yuboramiz. Shartnoma har bir safar oldidan imzolanadi.
          </p>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            to="/shartlar"
            className="inline-flex h-9 items-center rounded-full bg-shell px-3.5 text-[11px] font-semibold"
          >
            Ommaviy oferta
          </Link>
          <Link
            to="/maxfiylik"
            className="inline-flex h-9 items-center rounded-full bg-shell px-3.5 text-[11px] font-semibold"
          >
            Maxfiylik siyosati
          </Link>
          <Link
            to="/yordam"
            className="inline-flex h-9 items-center rounded-full bg-shell px-3.5 text-[11px] font-semibold"
          >
            Bron shartlari
          </Link>
        </div>
      </Section>
    </PageShell>
  );
}
