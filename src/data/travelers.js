/**
 * Demo "kim qayerga yo‘l olgan" feed.
 * Real applications add the signed-in traveller on top of these seeds, so the
 * feed answers the same question in the demo and in production.
 */
export const travelerStatus = {
  "en-route": {
    label: "Hozir yo‘lda",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    dot: "bg-emerald-500",
  },
  planned: {
    label: "Rejalashtirgan",
    chip: "bg-brand-50 text-brand-700 ring-brand-200/70",
    dot: "bg-brand",
  },
  returned: {
    label: "Qaytgan",
    chip: "bg-black/[0.04] text-ink-mute ring-black/10",
    dot: "bg-ink/30",
  },
};

export const travelers = [
  {
    id: "trav-1",
    name: "Dilnoza Karimova",
    from: "Toshkent",
    slug: "bali",
    dates: "12–18 dekabr",
    status: "en-route",
    note: "Nusa Penidaga qayiq va Ubudda oshpazlik darsi.",
  },
  {
    id: "trav-2",
    name: "Aziz Rahimov",
    from: "Samarqand",
    slug: "cappadocia",
    dates: "19–23 dekabr",
    status: "planned",
    note: "Birinchi marta sharda uchish — erta tongni kutmoqda.",
  },
  {
    id: "trav-3",
    name: "Maya Sokolova",
    from: "Almaty",
    slug: "santorini",
    dates: "24–30 dekabr",
    status: "planned",
    note: "Oiada quyosh botishi va bir kunda ikki plyaj.",
  },
  {
    id: "trav-4",
    name: "Javohir To‘rayev",
    from: "Buxoro",
    slug: "kyoto",
    dates: "02–08 yanvar",
    status: "en-route",
    note: "Choy marosimi va Kurama o‘rmoni.",
  },
  {
    id: "trav-5",
    name: "Nigora Yusupova",
    from: "Namangan",
    slug: "marrakech",
    dates: "10–15 yanvar",
    status: "planned",
    note: "Riad hovlisida ikki kecha, keyin Atlas tog‘lari.",
  },
  {
    id: "trav-6",
    name: "Timur Abdullayev",
    from: "Toshkent",
    slug: "samarkand",
    dates: "30 noyabr – 01 dekabr",
    status: "returned",
    note: "Registon tongi va mahalliy non ustaxonasi.",
  },
  {
    id: "trav-7",
    name: "Lola Ismoilova",
    from: "Farg‘ona",
    slug: "banff",
    dates: "14–21 yanvar",
    status: "planned",
    note: "Kanoeda ko‘l va bir kecha o‘rmon uyida.",
  },
  {
    id: "trav-8",
    name: "Bekzod Nazarov",
    from: "Qarshi",
    slug: "rio",
    dates: "05–12 fevral",
    status: "planned",
    note: "Kopakabana bo‘ylab ertalabki yugurish.",
  },
];
