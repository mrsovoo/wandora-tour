/**
 * Sana formati. Demo postlar ro‘yxati olib tashlangan — «Yangiliklar» faqat
 * haqiqiy postlardan (bot/kanal va studiya) to‘ladi.
 */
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
