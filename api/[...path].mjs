/**
 * Vercel funksiyasi — bitta catch-all: /api/*
 *
 * Mahalliy `npm run api` bilan bir xil router ishlaydi (server/api.mjs).
 * Vercel Node runtime `req`/`res` ni Node IncomingMessage/ServerResponse
 * sifatida beradi, shuning uchun qo‘shimcha adapter kerak emas.
 */
import { handleRequest } from "../server/api.mjs";

export default async function handler(req, res) {
  return handleRequest(req, res);
}
