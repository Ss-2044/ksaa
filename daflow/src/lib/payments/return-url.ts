import { siteConfig } from "@/config/site";

/** Where the customer goes after the hosted page: the merchant's callback_url (or our fallback page) + payment_id & status. */
export function merchantReturnUrl(p: { id: string; status: string; callbackUrl: string | null }) {
  const target = new URL(p.callbackUrl ?? `${siteConfig.url}/checkout/result`);
  target.searchParams.set("payment_id", p.id);
  target.searchParams.set("status", p.status.toLowerCase());
  return target.toString();
}
