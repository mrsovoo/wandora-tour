/**
 * Kompaniya ma’lumotlari — bitta joydan boshqariladi.
 *
 * ⚠️ To‘ldirish kerak: `phone`, `address`, `legalName`, `stir`, `licence`.
 * Bo‘sh qoldirilgan maydonlar saytda ko‘rsatilmaydi (bo‘sh havola chiqmaydi).
 * To‘ldirilgach sayt, footer va «Bog‘lanish» sahifasi o‘zi yangilanadi.
 */
export const company = {
  name: "Wandora Tour",
  legalName: "", // masalan: "WANDORA TRAVEL" MChJ
  stir: "", // masalan: 30xxxxxxx
  licence: "", // tur operatori litsenziyasi raqami
  address: "", // ofis manzili
  mapUrl: "", // Yandex/Google xarita havolasi
  workHours: "Dush–Shan, 09:00–19:00",

  phone: "", // +998 __ ___ __ __
  email: "wandoratravel.uz@gmail.com",

  telegramChannel: "https://t.me/wandoratour",
  telegramChannelHandle: "@wandoratour",
  telegramBot: "https://t.me/wandoratour_bot",
  telegramBotHandle: "@wandoratour_bot",
  instagram: "", // https://instagram.com/...
  youtube: "",
  facebook: "",

  founded: 2021,
};

/** Faqat qiymati bor havolalar — bo‘sh `href` chiqmasligi uchun. */
export function contactLinks() {
  const links = [];
  if (company.telegramChannel) {
    links.push({ id: "telegram", label: "Telegram", href: company.telegramChannel, kind: "telegram" });
  }
  if (company.phone) {
    links.push({
      id: "phone",
      label: company.phone,
      href: `tel:${company.phone.replace(/[^\d+]/g, "")}`,
      kind: "phone",
    });
  }
  if (company.email) {
    links.push({ id: "email", label: company.email, href: `mailto:${company.email}`, kind: "email" });
  }
  if (company.instagram) {
    links.push({ id: "instagram", label: "Instagram", href: company.instagram, kind: "instagram" });
  }
  if (company.youtube) {
    links.push({ id: "youtube", label: "YouTube", href: company.youtube, kind: "youtube" });
  }
  if (company.facebook) {
    links.push({ id: "facebook", label: "Facebook", href: company.facebook, kind: "facebook" });
  }
  return links;
}

/** Yuridik ma’lumotlar to‘liqmi? Bo‘lmasa footer’da faqat bor qismi chiqadi. */
export function legalLines() {
  const lines = [];
  if (company.legalName) lines.push(company.legalName);
  if (company.stir) lines.push(`STIR: ${company.stir}`);
  if (company.licence) lines.push(`Litsenziya: ${company.licence}`);
  if (company.address) lines.push(company.address);
  return lines;
}
