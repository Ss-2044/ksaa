import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Container } from "@/components/site/section";
import { CodeBlock } from "@/components/site/code-block";
import { siteConfig } from "@/config/site";

const BASE = `${siteConfig.url.replace(/\/$/, "")}/api/v1`;

const createCurl = `curl ${BASE}/payments \\
  -H "Authorization: Bearer dk_test_xxxxxxxxxxxxxxxx" \\
  -H "Idempotency-Key: order-10482" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 24900,
    "currency": "SAR",
    "method": "mada",
    "description": "Order #10482",
    "reference": "10482",
    "callback_url": "https://shop.example.sa/checkout/return",
    "customer": { "email": "customer@example.com" }
  }'`;

const createResponse = `{
  "id": "pay_cm4x9a2k10003",
  "status": "pending",
  "amount": 24900,
  "currency": "SAR",
  "method": "mada",
  "gateway": "geidea",
  "redirect_url": "https://checkout.geidea.example/session/abc123",
  "routing": {
    "rule": "mada → lowest fee",
    "strategy": "lowest_fee",
    "reason": "rule \"mada → lowest fee\": lowest fee — geidea 1.99 SAR vs moyasar 2.49 SAR",
    "order": ["geidea", "moyasar", "tap"]
  },
  "attempts": [
    { "gateway": "geidea", "sequence": 1, "status": "pending", "latency_ms": 212, "error": null }
  ],
  "fee": 0,
  "livemode": false,
  "created_at": "2026-12-01T18:42:10Z"
}`;

const refundCurl = `curl ${BASE}/payments/pay_cm4x9a2k10003/refunds \\
  -H "Authorization: Bearer dk_test_xxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{ "amount": 5000, "reason": "partial return" }'   # omit amount for a full refund`;

const simulateCurl = `# Sandbox only — test your failover handling
-d '{ "amount": 24900, "method": "mada", "simulate": "first_gateway_down" }'
# or "all_gateways_down" → 502 all_gateways_failed`;

const nodeExample = `import crypto from "node:crypto";

const res = await fetch("${BASE}/payments", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.DAFLOW_SECRET_KEY}\`,
    "Idempotency-Key": crypto.randomUUID(),
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ amount: 24900, currency: "SAR", method: "apple_pay" }),
});

const payment = await res.json();
// Redirect the customer to the gateway's hosted page — card data never touches your server or ours
redirect(payment.redirect_url);`;

const getCurl = `curl ${BASE}/payments/pay_cm4x9a2k10003 \\
  -H "Authorization: Bearer dk_test_xxxxxxxxxxxxxxxx"`;

const verifyWebhook = `import crypto from "node:crypto";

// Daflow-Signature: t=1733078530,v1=5f2b…
export function verifyDaflowSignature(rawBody, header, secret) {
  const { t, v1 } = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false; // 5-minute tolerance
  const expected = crypto.createHmac("sha256", secret).update(\`\${t}.\${rawBody}\`).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1));
}`;

const EVENTS = ["payment.succeeded", "payment.failed", "payment.failover", "refund.created"];

export async function generateMetadata({ params }: PageProps<"/[locale]/developers">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "developers" });
  return { title: t("metaTitle"), description: t("subtitle") };
}

export default async function DevelopersPage({ params }: PageProps<"/[locale]/developers">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("developers");

  return (
    <Container className="py-20">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">{t("eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{t("title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t("subtitle")}</p>
        <p className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-2 text-sm">
          <span className="text-muted-foreground">{t("baseUrl")}</span>
          <code dir="ltr" className="font-mono">{BASE}</code>
        </p>
      </div>

      <div className="mt-16 space-y-20">
        <Doc title={t("auth.title")} body={t("auth.body")}>
          <CodeBlock title="Header" code={`Authorization: Bearer dk_test_xxxxxxxxxxxxxxxx`} />
        </Doc>

        <Doc title={t("create.title")} body={t("create.body")} method="POST" path="/v1/payments">
          <CodeBlock title="cURL" code={createCurl} />
          <CodeBlock title={`${t("response")} · 201`} code={createResponse} />
          <CodeBlock title="Node.js" code={nodeExample} />
        </Doc>

        <Doc title={t("status.title")} body={t("status.body")} method="GET" path="/v1/payments/:id">
          <CodeBlock title="cURL" code={getCurl} />
        </Doc>

        <Doc title={t("refunds.title")} body={t("refunds.body")} method="POST" path="/v1/payments/:id/refunds">
          <CodeBlock title="cURL" code={refundCurl} />
        </Doc>

        <Doc title={t("simulate.title")} body={t("simulate.body")}>
          <CodeBlock title="Sandbox" code={simulateCurl} />
        </Doc>

        <Doc title={t("idempotency.title")} body={t("idempotency.body")}>
          <CodeBlock title="Header" code={`Idempotency-Key: 7c1f6a3e-2b9d-4c55-8f0e-1d2a3b4c5d6e`} />
        </Doc>

        <Doc title={t("webhooks.title")} body={t("webhooks.body")}>
          <div className="rounded-2xl border bg-card p-5">
            <p className="text-sm font-medium">{t("webhooks.events")}</p>
            <ul className="mt-3 flex flex-wrap gap-2" dir="ltr">
              {EVENTS.map((e) => <li key={e} className="rounded-lg bg-muted px-2.5 py-1 font-mono text-xs">{e}</li>)}
            </ul>
          </div>
          <CodeBlock title="verify-signature.js" code={verifyWebhook} />
        </Doc>

        <Doc title={t("errors.title")}>
          <div className="overflow-hidden rounded-2xl border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {(t.raw("errors.rows") as { code: string; desc: string }[]).map((r) => (
                  <tr key={r.code} className="border-b last:border-0">
                    <td className="w-24 p-4 font-mono font-semibold text-primary">{r.code}</td>
                    <td className="p-4 text-muted-foreground">{r.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Doc>
      </div>

      <div className="mt-20 flex flex-col items-center justify-between gap-6 rounded-3xl border bg-card p-10 sm:flex-row">
        <div>
          <h2 className="text-2xl font-semibold">{t("ctaTitle")}</h2>
          <p className="mt-2 text-muted-foreground">{t("ctaBody")}</p>
        </div>
        <Link href="/signup" className={buttonClass({ size: "lg" })}>{t("ctaTitle")}</Link>
      </div>
    </Container>
  );
}

function Doc({ title, body, method, path, children }: { title: string; body?: string; method?: string; path?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h2 className="text-2xl font-semibold">{title}</h2>
        {method && (
          <p dir="ltr" className="mt-3 inline-flex items-center gap-2 font-mono text-sm">
            <span className="rounded-md bg-primary/10 px-2 py-0.5 font-semibold text-primary">{method}</span>
            {path}
          </p>
        )}
        {body && <p className="mt-3 leading-relaxed text-muted-foreground">{body}</p>}
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}
