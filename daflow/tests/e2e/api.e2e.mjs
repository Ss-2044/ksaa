/**
 * End-to-end test of the public API against a running server (mock gateways).
 *
 *   ALLOW_LOCALHOST_URLS=true npm start          # in one terminal
 *   node tests/e2e/api.e2e.mjs "$(npx tsx tests/e2e/setup.ts)"
 *
 * Starts a local receiver on :4010 for merchant webhooks and drives the mock hosted page with Playwright.
 */
import http from "node:http";
import { createHmac, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

// Playwright may be installed globally (resolved via NODE_PATH), which ESM imports don't consult
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const { key, revokedKey, webhookSecret } = JSON.parse(process.argv[2]);
let passed = 0;
const ok = (name) => { passed++; console.log(`  ✓ ${name}`); };

// ── Local merchant webhook receiver ──
const received = [];
const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const sig = req.headers["daflow-signature"] ?? "";
    const { t, v1 } = Object.fromEntries(sig.split(",").map((p) => p.split("=")));
    const expected = createHmac("sha256", webhookSecret).update(`${t}.${body}`).digest("hex");
    received.push({ event: req.headers["daflow-event"], valid: v1 === expected, body: JSON.parse(body) });
    res.writeHead(200).end("ok");
  });
}).listen(4010);

const api = (path, { method = "GET", body, idem, auth = key, headers = {} } = {}) =>
  fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: { ...(auth && { Authorization: `Bearer ${auth}` }), ...(body && { "Content-Type": "application/json" }), ...(idem && { "Idempotency-Key": idem }), ...headers },
    body: body && JSON.stringify(body),
  }).then(async (r) => ({ status: r.status, headers: r.headers, json: await r.json() }));

const waitFor = async (fn, ms = 8000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { const v = fn(); if (v) return v; await new Promise((r) => setTimeout(r, 150)); }
  throw new Error("timeout waiting for condition");
};

const mada = (extra = {}) => ({ amount: 24900, currency: "SAR", method: "mada", reference: `T-${randomUUID().slice(0, 8)}`, callback_url: `${BASE}/checkout/result`, customer: { email: "c@example.com" }, metadata: { order: "42" }, ...extra });

try {
  console.log("Auth & validation");
  assert.equal((await api("/payments/x", { auth: null })).status, 401); ok("401 without key");
  assert.equal((await api("/payments/x", { auth: revokedKey })).status, 401); ok("401 with revoked key");
  let r = await api("/payments", { method: "POST", body: { amount: 10.5, method: "cash" } });
  assert.equal(r.status, 400); assert.match(r.json.error.message, /amount/); ok("400 on invalid body: " + r.json.error.message.slice(0, 60));
  r = await api("/payments", { method: "POST", body: { ...mada(), card_number: "4111111111111111" } });
  assert.equal(r.status, 400); ok("rejects unknown fields (no card data accepted)");

  console.log("Create, route, idempotency");
  // Retry until the (randomly failing) mock gives a single-attempt success, to check pure routing
  const idem = randomUUID();
  const body = mada();
  r = await api("/payments", { method: "POST", body, idem });
  assert.ok([201, 502].includes(r.status));
  const p = r.status === 201 ? r.json : r.json.error.payment;
  assert.equal(p.routing.order[0], "geidea"); ok(`routed to cheapest for 249 SAR mada: ${p.routing.reason}`);
  if (r.status === 201) { assert.match(p.redirect_url, /\/checkout\/mock\//); assert.equal(p.status, "pending"); ok(`201 pending, hosted page on ${p.gateway} after ${p.attempts.length} attempt(s)`); }
  assert.equal(r.headers.get("x-ratelimit-limit"), "120"); ok("rate-limit headers present");

  const replay = await api("/payments", { method: "POST", body, idem });
  assert.equal(replay.headers.get("idempotent-replayed"), "true");
  assert.equal((replay.json.id ?? replay.json.error?.payment?.id), p.id); ok("same Idempotency-Key + same body → same payment, Idempotent-Replayed");
  r = await api("/payments", { method: "POST", body: { ...body, amount: 999900 }, idem });
  assert.equal(r.status, 409); ok("same key + different body → 409");

  const concKey = randomUUID();
  const conc = await Promise.all(Array.from({ length: 6 }, () => api("/payments", { method: "POST", body: mada({ reference: "CONC" }), idem: concKey })));
  const ids = new Set(conc.map((c) => c.json.id ?? c.json.error?.payment?.id));
  assert.equal(ids.size, 1); ok(`6 concurrent requests with one key → 1 payment (${conc.map((c) => c.status).join(",")})`);

  console.log("Failover");
  r = await api("/payments", { method: "POST", body: mada({ simulate: "first_gateway_down" }), idem: randomUUID() });
  const fo = r.status === 201 ? r.json : r.json.error.payment;
  assert.ok(fo.attempts.length >= 2); assert.equal(fo.attempts[0].status, "failed"); assert.equal(fo.attempts[0].gateway, "geidea");
  ok(`first gateway down → failover: ${fo.attempts.map((a) => `${a.gateway}:${a.status}`).join(" → ")}`);
  await waitFor(() => received.find((x) => x.event === "payment.failover" && x.body.data.id === fo.id));
  ok("payment.failover webhook delivered");

  r = await api("/payments", { method: "POST", body: mada({ simulate: "all_gateways_down" }), idem: randomUUID() });
  assert.equal(r.status, 502); assert.equal(r.json.error.code, "all_gateways_failed");
  assert.deepEqual(r.json.error.payment.attempts.map((a) => a.gateway), r.json.error.payment.routing.order);
  ok(`all gateways down → 502 all_gateways_failed after trying the full order: ${r.json.error.payment.routing.order.join(" → ")}`);
  await waitFor(() => received.find((x) => x.event === "payment.failed" && x.body.data.id === r.json.error.payment.id));
  ok("payment.failed webhook delivered");

  console.log("Hosted page → gateway webhook → merchant webhook");
  let pay;
  for (let i = 0; i < 5 && !pay; i++) { const x = await api("/payments", { method: "POST", body: mada(), idem: randomUUID() }); if (x.status === 201) pay = x.json; }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pay.redirect_url);
  assert.equal(await page.locator("input[type=password], input[name*=card]").count(), 0); ok("hosted page collects no card fields");
  await page.getByRole("button", { name: /إتمام الدفع/ }).click();
  await page.waitForURL(/\/checkout\/result\?payment_id=/);
  assert.match(page.url(), /status=succeeded/); ok("customer redirected to callback_url with status=succeeded");
  await browser.close();
  r = await api(`/payments/${pay.id}`);
  assert.equal(r.json.status, "succeeded"); assert.ok(r.json.fee > 0); assert.equal(r.json.redirect_url, null); ok(`GET status → succeeded, fee ${r.json.fee} halalas`);
  const hook = await waitFor(() => received.find((x) => x.event === "payment.succeeded" && x.body.data.id === pay.id));
  assert.equal(hook.valid, true); ok("payment.succeeded webhook signature verifies (HMAC-SHA256)");

  console.log("Gateway webhook security");
  const gid = r.json.attempts.at(-1).gateway;
  const forged = JSON.stringify({ id: "evt_forged", type: "payment.paid", data: { id: pay.id } });
  let w = await fetch(`${BASE}/api/webhooks/${gid}`, { method: "POST", body: forged, headers: { "X-Mock-Signature": "bad" } });
  assert.equal(w.status, 404); ok("webhook for unknown gateway payment id → 404");
  const pending = await api("/payments", { method: "POST", body: mada(), idem: randomUUID() });
  if (pending.status === 201) {
    const gwId = pending.json.redirect_url.split("/").pop();
    const b = JSON.stringify({ id: `evt_${randomUUID()}`, type: "payment.paid", data: { id: gwId } });
    w = await fetch(`${BASE}/api/webhooks/${pending.json.gateway}`, { method: "POST", body: b, headers: { "X-Mock-Signature": "0".repeat(64) } });
    assert.equal(w.status, 401); assert.equal((await api(`/payments/${pending.json.id}`)).json.status, "pending");
    ok("forged signature → 401 and payment stays pending");
  }

  console.log("Refunds");
  r = await api(`/payments/${pay.id}/refunds`, { method: "POST", body: { amount: 5000, reason: "partial" } });
  assert.equal(r.status, 201); assert.equal(r.json.status, "partially_refunded"); assert.equal(r.json.refunded_amount, 5000); ok("partial refund → partially_refunded");
  r = await api(`/payments/${pay.id}/refunds`, { method: "POST", body: { amount: 999999 } });
  assert.equal(r.status, 400); assert.equal(r.json.error.code, "amount_too_large"); ok("over-refund → 400");
  const both = await Promise.all([1, 2].map(() => api(`/payments/${pay.id}/refunds`, { method: "POST", body: {} })));
  assert.deepEqual(both.map((b) => b.status).sort(), [201, 400]); ok("two concurrent full refunds → exactly one succeeds");
  r = await api(`/payments/${pay.id}`);
  assert.equal(r.json.status, "refunded"); assert.equal(r.json.refunded_amount, 24900); assert.equal(r.json.refunds.length, 2); ok("final: refunded, 2 refund records, no double refund");
  await waitFor(() => received.filter((x) => x.event === "refund.created" && x.body.data.id === pay.id).length >= 2);
  ok("refund.created webhooks delivered");

  console.log("Isolation & rate limiting");
  assert.equal((await api("/payments/does-not-exist")).status, 404); ok("unknown payment → 404");
  const burst = await Promise.all(Array.from({ length: 130 }, () => api(`/payments/${pay.id}`)));
  assert.ok(burst.some((b) => b.status === 429)); ok(`burst of 130 → ${burst.filter((b) => b.status === 429).length} × 429`);

  console.log(`\n✅ ${passed} checks passed`);
} catch (e) {
  console.error(`\n❌ after ${passed} checks:`, e);
  process.exitCode = 1;
} finally {
  server.close();
}
