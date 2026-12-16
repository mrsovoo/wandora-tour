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

/**
 * Sayohatchilar feedi — faqat haqiqiy arizalar asosida to‘ladi
 * (sayt foydalanuvchisi o‘z arizasini qo‘shganda ko‘rinadi).
 */
export const travelers = [];
