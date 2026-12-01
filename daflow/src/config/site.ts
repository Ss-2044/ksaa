/**
 * الهوية والإعدادات العامة للمنصة — عدّل هذا الملف فقط لتغيير الاسم أو الألوان.
 * Brand & global settings — change the product name here only.
 */
export const siteConfig = {
  name: { ar: "دَفلو", en: "Daflow" },
  tagline: {
    ar: "ربط واحد لكل بوابات الدفع",
    en: "One integration for every payment gateway",
  },
  description: {
    ar: "منصة سعودية لتنسيق المدفوعات: وجّه كل عملية لأنسب بوابة، وحوّل تلقائياً عند الفشل، وتابع كل شيء من لوحة واحدة.",
    en: "A Saudi payment orchestration platform: route every transaction to the best gateway, fail over automatically, and track everything in one dashboard.",
  },
  // On Vercel, falls back to the project's production domain when NEXT_PUBLIC_APP_URL isn't set
  url:
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  supportEmail: "support@example.com",
  salesEmail: "sales@example.com",
  /** ألوان الشعار (تدرّج) — Logo gradient colors */
  brand: { from: "#2563EB", to: "#14B8A6" },
  currency: "SAR",
  defaultLocale: "ar" as const,
  locales: ["ar", "en"] as const,
} as const;

export type Locale = (typeof siteConfig.locales)[number];
