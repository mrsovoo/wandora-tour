import { useSyncExternalStore } from "react";

/**
 * Valyuta almashtirgich: narxlar bazada AQSH dollarida saqlanadi, foydalanuvchi
 * esa USD yoki UZS ko‘rinishini tanlaydi. Tanlov localStorage’da qoladi.
 */
const KEY = "wandora:currency";
const listeners = new Set();

/** Markaziy kurs. Haqiqiy kurs o‘zgarsa — shu yerni yangilang (yoki API’dan oling). */
export const UZS_PER_USD = 12650;

export const CURRENCIES = [
  { code: "USD", label: "USD", short: "$" },
  { code: "UZS", label: "UZS", short: "so‘m" },
];

function readInitial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "USD" || saved === "UZS") return saved;
  } catch {
    /* localStorage yo‘q (SSR) */
  }
  return "USD";
}

let current = typeof window === "undefined" ? "USD" : readInitial();

export function getCurrency() {
  return current;
}

export function setCurrency(next) {
  const code = next === "UZS" ? "UZS" : "USD";
  if (code === current) return;
  current = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* jim */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function formatMoney(usd, currency = current) {
  const value = Number(usd) || 0;
  if (currency === "UZS") {
    const sum = Math.round((value * UZS_PER_USD) / 1000) * 1000;
    return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(sum)} so‘m`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Joriy valyuta + uni almashtirish funksiyasi. */
export function useCurrency() {
  const currency = useSyncExternalStore(subscribe, () => current, () => "USD");
  return [currency, setCurrency];
}

/** `const money = useMoney()` → money(659) joriy valyutada. */
export function useMoney() {
  const [currency] = useCurrency();
  return (usd) => formatMoney(usd, currency);
}
