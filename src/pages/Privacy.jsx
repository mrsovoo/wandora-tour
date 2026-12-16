import PageShell, { Prose, Section } from "../components/PageShell";
import QuickContact from "../components/QuickContact";
import { company } from "../data/company";

export default function Privacy() {
  return (
    <PageShell
      pageTitle="Maxfiylik siyosati"
      eyebrow="Huquqiy"
      title="Maxfiylik siyosati"
      lead="Qaysi ma’lumotni yig‘amiz, nima uchun saqlaymiz va qanday o‘chirib tashlash mumkin — qisqa va aniq tilda."
    >
      <Section title="1. Qanday ma’lumot yig‘amiz">
        <Prose>
          <p>
            <b>Ariza berganingizda:</b> ism, telefon raqami, email (ixtiyoriy), safar sanasi,
            kishi soni va siz yozgan izoh. Bu ma’lumotlar buyurtmani qabul qilish va
            bajarish uchun kerak.
          </p>
          <p>
            <b>Saytdan foydalanib:</b> brauzeringizning lokal xotirasida (localStorage)
            saqlanganlar ro‘yxati va tanlangan valyuta saqlanadi — serverga yuborilmaydi.
          </p>
          <p>
            <b>To‘lov ma’lumotlari:</b> karta raqami saytda hech qachon saqlanmaydi. To‘lov
            bank yoki to‘lov tizimining himoyalangan sahifasida amalga oshiriladi.
          </p>
        </Prose>
      </Section>

      <Section title="2. Nima uchun ishlatamiz">
        <Prose>
          <p>
            Arizani tasdiqlash, safar tafsilotlarini yuborish, to‘lov va shartnoma uchun
            bog‘lanish. Reklama maqsadida uchinchi tomonga sotilmaydi.
          </p>
          <p>
            Sayt statistikasi umumlashtirilgan ko‘rinishda (qaysi sahifa ko‘p ochiladi)
            yuritiladi — bu sizni shaxsan aniqlash uchun ishlatilmaydi.
          </p>
        </Prose>
      </Section>

      <Section title="3. Qancha vaqt saqlanadi">
        <Prose>
          <p>
            Ariza va shartnoma hujjatlari buxgalteriya talabiga muvofiq saqlanadi.
            Marketing ro‘yxatidan istalgan vaqtda chiqib ketishingiz mumkin.
          </p>
        </Prose>
      </Section>

      <Section title="4. Sizning huquqlaringiz">
        <Prose>
          <p>
            O‘zingiz haqingizdagi ma’lumotni ko‘rish, tuzatish yoki o‘chirishni so‘rash
            huquqingiz bor. So‘rovni Telegram yoki pochta orqali yuboring — 10 ish kuni
            ichida javob beramiz.
          </p>
        </Prose>
        <QuickContact context="maxfiylik so‘rovi" compact />
      </Section>

      <Section title="5. Aloqa">
        <Prose>
          <p>
            {company.name}
            {company.legalName ? ` (${company.legalName})` : ""} — ma’lumotlar bo‘yicha
            mas’ul shaxs: {company.email || company.telegramChannelHandle}.
          </p>
          <p className="text-[11.5px] text-ink-mute">
            Siyosat oxirgi marta 2026-yil dekabrda yangilangan. O‘zgarishlar shu sahifada
            e’lon qilinadi.
          </p>
        </Prose>
      </Section>
    </PageShell>
  );
}
