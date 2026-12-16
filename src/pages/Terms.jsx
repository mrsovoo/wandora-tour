import { Link } from "react-router-dom";
import PageShell, { Prose, Section } from "../components/PageShell";
import { company } from "../data/company";
import { cancellationPolicy } from "../data/trip";

export default function Terms() {
  return (
    <PageShell
      pageTitle="Foydalanish shartlari"
      eyebrow="Huquqiy"
      title="Foydalanish shartlari va ommaviy oferta"
      lead="Sayt orqali ariza qoldirish, bron qilish va to‘lov qoidalari. Shartlar har bir safar uchun imzolanadigan shartnomaning asosidir."
    >
      <Section title="1. Umumiy qoidalar">
        <Prose>
          <p>
            Saytdan foydalanish orqali siz shu shartlarga rozilik bildirasiz. Sayt
            materiallari {company.name} ga tegishli; ularni tijoriy maqsadda qayta
            chop etish uchun yozma ruxsat kerak.
          </p>
          <p>
            Saytda ko‘rsatilgan narxlar va sanalar ma’lumot uchun. Yakuniy narx ariza
            tasdiqlanganda, shartnomada belgilanadi.
          </p>
        </Prose>
      </Section>

      <Section title="2. Bron qilish">
        <Prose>
          <p>
            Ariza qoldirish hali bron hisoblanmaydi: menejer joy mavjudligini tasdiqlagach,
            shartnoma imzolanadi va depozit (20%) to‘lanadi — shundan keyingina joy sizniki
            bo‘ladi.
          </p>
          <p>
            Guruhdagi minimal kishi soni yig‘ilmasa, safar bekor qilinishi mumkin. Bu holatda
            sizga 14 kundan kechiktirmay xabar beriladi va to‘lov to‘liq qaytariladi yoki
            boshqa sana taklif qilinadi.
          </p>
        </Prose>
      </Section>

      <Section title="3. To‘lov">
        <Prose>
          <p>
            To‘lov bank kartasi, bank o‘tkazmasi yoki menejer yuborgan to‘lov havolasi orqali
            amalga oshiriladi. Har bir to‘lov uchun kvitansiya beriladi.
          </p>
          <p>
            Valyuta: narxlar AQSH dollarida belgilanadi. So‘mda to‘lov kuni amaldagi kurs
            bo‘yicha hisoblanadi.
          </p>
        </Prose>
      </Section>

      <Section title="4. Bekor qilish">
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
            Batafsil tartib va istisnolar <Link to="/yordam" className="underline">Yordam markazida</Link>.
          </p>
        </Prose>
      </Section>

      <Section title="5. Javobgarlik">
        <Prose>
          <p>
            {company.name} safar dasturini bajarish uchun javobgar. Aviakompaniya reysini
            bekor qilishi, ob-havo sharoiti yoki chegara yopilishi kabi bizga bog‘liq
            bo‘lmagan holatlar uchun javobgarlik qonun doirasida cheklanadi.
          </p>
          <p>
            Sayohatchidan: yo‘l hujjatlari, viza talablari va sug‘urta shartlarini
            tekshirish — safar oldidan yuboriladigan yo‘riqnomada ko‘rsatiladi.
          </p>
        </Prose>
      </Section>

      <Section title="6. O‘zgarishlar">
        <Prose>
          <p>
            Shartlar yangilanishi mumkin. Sizning arizangizga ta’sir qiladigan o‘zgarish
            bo‘lsa, alohida xabar beramiz.
          </p>
          <p className="text-[11.5px] text-ink-mute">
            Oxirgi tahrir: 2026-yil dekabr. Aloqa: {company.email || company.telegramChannelHandle}
          </p>
        </Prose>
      </Section>
    </PageShell>
  );
}
