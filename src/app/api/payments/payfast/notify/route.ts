// PayFast ITN (Instant Transaction Notification) endpoint.
// PayFast posts here after a payment; this is the only place an order becomes paid.
//
// Checks, in PayFast's recommended order: signature, merchant, source IP, amount,
// then a server-to-server confirmation with PayFast. Responses:
//   200  handled (or a repeat of one already handled), so PayFast stops retrying
//   400  failed verification; not from PayFast or tampered with
//   500/502  our side or PayFast's validate call failed; PayFast will retry

import { prisma } from "@/lib/db";
import { amountMatches, clientIp, confirmWithPayFast, isPayFastIp, parseItn, payfastConfig, validItnSignature } from "@/lib/payfast";
import { markOrderPaid } from "@/lib/payments";

export const dynamic = "force-dynamic";

const reply = (status: number, body = "") => new Response(body, { status, headers: { "Content-Type": "text/plain" } });

export async function POST(request: Request) {
  const cfg = payfastConfig();
  if (!cfg) {
    console.error("[payfast] ITN received but PAYFAST_MERCHANT_ID / PAYFAST_MERCHANT_KEY are not set");
    return reply(503);
  }

  const itn = parseItn(await request.text());
  const d = itn.data;
  const tag = `[payfast] ITN ${d.m_payment_id ?? "?"} / pf ${d.pf_payment_id ?? "?"}`;

  if (!validItnSignature(itn, cfg.passphrase)) {
    console.warn(`${tag}: rejected, signature mismatch`);
    return reply(400, "bad signature");
  }
  if (d.merchant_id !== cfg.merchantId) {
    console.warn(`${tag}: rejected, merchant_id ${d.merchant_id} is not ours`);
    return reply(400, "wrong merchant");
  }
  const ip = clientIp(request.headers);
  if (cfg.checkIp && !isPayFastIp(ip)) {
    console.warn(`${tag}: rejected, source IP ${ip ?? "unknown"} is not a PayFast address`);
    return reply(400, "unknown source");
  }

  const order = d.m_payment_id
    ? await prisma.order.findUnique({ where: { reference: d.m_payment_id }, select: { id: true, total: true, status: true, paymentReference: true } })
    : null;
  if (!order) {
    console.warn(`${tag}: rejected, no such order`);
    return reply(400, "unknown order");
  }
  if (!d.pf_payment_id) return reply(400, "missing pf_payment_id");

  // A repeat of a notification we've already handled: acknowledge and stop.
  if (order.paymentReference === d.pf_payment_id) return reply(200, "OK");

  if (!amountMatches(order.total, d.amount_gross)) {
    console.warn(`${tag}: rejected, amount_gross ${d.amount_gross} but order total is ${order.total}.00`);
    return reply(400, "amount mismatch");
  }

  try {
    if (!(await confirmWithPayFast(cfg, itn))) {
      console.warn(`${tag}: rejected, PayFast did not confirm this notification`);
      return reply(400, "not confirmed");
    }
  } catch (err) {
    console.error(`${tag}: could not reach PayFast to confirm, asking for a retry`, err);
    return reply(502, "retry");
  }

  if (d.payment_status !== "COMPLETE") {
    // Once-off payments only report COMPLETE; anything else leaves the order pending.
    console.info(`${tag}: payment_status ${d.payment_status}, order left ${order.status}`);
    return reply(200, "OK");
  }

  try {
    const result = await markOrderPaid(order.id, { provider: "payfast", reference: d.pf_payment_id });
    if (result.outcome === "not_pending") {
      // Paid twice (e.g. two tabs), or paid after staff changed it. Needs a person to look at it.
      console.error(`${tag}: payment COMPLETE but order ${result.reference} is already ${result.status} with another payment. Check for a refund.`);
    } else {
      console.info(`${tag}: ${result.outcome === "paid" ? "order marked paid" : "already paid"}`);
    }
    return reply(200, "OK");
  } catch (err) {
    console.error(`${tag}: failed to record payment`, err);
    return reply(500, "retry");
  }
}
