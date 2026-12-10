export const seedPosts = [
  {
    id: "post-cappadocia-balloons",
    title: "Yangi marshrut: Kapadokiyada shar tongi",
    body: "Endi Kapadokiya safarimiz shar tongidan boshlanadi: ertalab kapadokiya osmonida uchish, keyin Goreme vodiylari bo‘ylab sekin yurish. Guruh 10 kishi bilan cheklangan — tongni shoshilmasdan o‘tkazish uchun.",
    tag: "Yangi marshrut",
    image: "/images/cappadocia-sky.jpg",
    destination: "cappadocia",
    channel: "@wandoratour",
    createdAt: "2026-12-08T09:00:00.000Z",
    status: "channel",
  },
  {
    id: "post-samarkand-winter",
    title: "Qishki Samarqand: Registon tongda",
    body: "Dekabr va yanvarda Samarqandda odam kam, yorug‘lik esa eng chiroyli. Registon maydonida ertalabki sayr, keyin Shohi Zinda va issiq non ustidagi suhbat — qishki marshrutimiz shunday.",
    tag: "Mavsum",
    image: "/images/samarkand.jpg",
    destination: "samarkand",
    channel: "@wandoratour",
    createdAt: "2026-12-02T07:30:00.000Z",
    status: "channel",
  },
  {
    id: "post-santorini-guide",
    title: "Santorinda yangi mahalliy gid",
    body: "Santorini safarlarimizni endi Eleni olib boradi — u orolda tug‘ilgan, oilaviy vinozorlari va eng tinch ko‘rfazalarni biladi. Yunon oshxonasi bo‘yicha kechki suhbat ham uning hissasi.",
    tag: "Yangi gid",
    image: "/images/santorini.jpg",
    destination: "santorini",
    channel: "@wandoratour",
    createdAt: "2026-11-27T12:00:00.000Z",
    status: "site",
  },
];

const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()}-${months[date.getMonth()]} ${date.getFullYear()}`;
}
