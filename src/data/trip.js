/**
 * Safar shartlari: nima kiradi / kirmaydi, bekor qilish qoidalari va FAQ.
 * Bitta joydan boshqariladi — tur sahifasi ham, «Yordam» sahifasi ham shundan
 * o‘qiydi. Narxlar AQSH dollarida.
 */

export const includedByDefault = [
  "Mehmonxonada qo‘nim (2 kishilik xona, nonushta bilan)",
  "Mahalliy gid — butun safar davomida",
  "Aeroport va shahar ichidagi transferlar",
  "Dasturdagi barcha kirish chiptalari va ekskursiyalar",
  "Kichik guruh (ko‘pi bilan 12 kishi)",
];

export const excludedByDefault = [
  "Xalqaro aviachiptalar",
  "Viza to‘lovlari va konsullik yig‘imlari",
  "Sayohat sug‘urtasi (ixtiyoriy, yordam beramiz)",
  "Shaxsiy xarajatlar, suvenirlar, qo‘shimcha ichimliklar",
  "Dasturda ko‘rsatilmagan kechki ovqatlar",
  "Gid va haydovchi uchun ixtiyoriy minnatdorchilik",
];

/** Har bir yo‘nalish uchun alohida shart bo‘lsa, shu yerda override qilinadi. */
export const includedBySlug = {
  samarkand: [
    "Mehmonxona va hovlili mehmon uyida qo‘nim",
    "Mahalliy gid (o‘zbek/rus tilida)",
    "Buxoro va Nurataga transferlar",
    "Registon, Konigil va cho‘l qal’asiga kirish",
    "Palov tayyorlash darsi va nonushtalar",
  ],
};

export function includedFor(slug) {
  return includedBySlug[slug] || includedByDefault;
}

export function excludedFor() {
  return excludedByDefault;
}

/** Bekor qilish shartlari — sana bo‘yicha bosqichlar. */
export const cancellationPolicy = [
  {
    when: "Safar boshlanishidan 30 kun oldin",
    what: "To‘lovning 100% i qaytariladi (bank komissiyasidan tashqari)",
  },
  {
    when: "29–15 kun oldin",
    what: "70% qaytariladi yoki boshqa sanaga o‘tkaziladi",
  },
  {
    when: "14–7 kun oldin",
    what: "50% qaytariladi yoki 100% boshqa sanaga o‘tkaziladi",
  },
  {
    when: "7 kundan kam qolganda",
    what: "Qaytarilmaydi — lekin safarni boshqa ismga o‘tkazish mumkin",
  },
];

/** Safar sahifasidagi qisqa savol-javob. */
export const faq = [
  {
    q: "To‘lov qanday amalga oshiriladi?",
    a: "Ariza qoldirganingizdan keyin menejer 24 soat ichida bog‘lanadi va shartnoma hamda to‘lov havolasini yuboradi. To‘lov faqat joy tasdiqlangandan so‘ng olinadi.",
  },
  {
    q: "Oldindan to‘lov (depozit) qilsa bo‘ladimi?",
    a: "Ha. Joyni ushlab turish uchun umumiy summaning 20% i yetarli, qolgani safardan 14 kun oldin to‘lanadi.",
  },
  {
    q: "Guruhda nechta kishi bo‘ladi?",
    a: "Ko‘pi bilan 12 kishi. O‘rtacha guruh 8–10 kishi — kichik avtobus, tinchroq dasturxon.",
  },
  {
    q: "Bolalar bilan borsa bo‘ladimi?",
    a: "Ha, 6 yoshdan katta bolalar uchun mos. 12 yoshgacha chegirma mavjud — ariza izohida yozing.",
  },
  {
    q: "Viza kerakmi?",
    a: "Yo‘nalishga qarab farq qiladi. O‘zbekiston pasporti uchun vizasiz yo‘nalishlarni ariza bosqichida aytamiz, qolganlarida taklifnoma va yo‘riqnoma beramiz.",
  },
  {
    q: "Sug‘urta majburiymi?",
    a: "Majburiy emas, lekin tavsiya qilamiz. Kerak bo‘lsa, safar narxiga qo‘shib rasmiylashtirib beramiz.",
  },
];
