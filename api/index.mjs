/**
 * Vercel funksiyasi — bitta kirish nuqtasi: /api/*
 *
 * Muhim: Next.js bo‘lmagan loyihada `api/[...path].mjs` fayl nomi faqat BITTA
 * yo‘l segmentini qabul qiladi (`/api/health` ishlaydi, `/api/admin/login`
 * esa Vercel’ning o‘z 404’iga tushadi). Shuning uchun barcha `/api/*`
 * so‘rovlarini `vercel.json`dagi rewrite orqali shu faylga yuboramiz —
 * rewrite `req.url` ni o‘zgartirmaydi, router asl yo‘lni ko‘radi.
 *
 * Mahalliy `npm run api` bilan bir xil router ishlaydi (server/api.mjs).
 */
import { handleRequest } from "../server/api.mjs";

export default async function handler(req, res) {
  return handleRequest(req, res);
}
