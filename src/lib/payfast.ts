// PayFast hosted checkout ("Custom integration") and ITN verification.
// Docs: https://developers.payfast.co.za/docs
//
// Flow: placeOrder creates a pending order and hands the browser a signed form
// that posts to PayFast's hosted payment page. PayFast then posts an ITN
// (Instant Transaction Notification) to our notify URL; that is the only thing
// that marks an order paid. We never see card details.

import { createHash, timingSafeEqual } from "node:crypto";
import { appUrl } from "./notify";

const SANDBOX_HOST = "sandbox.payfast.co.za";
const LIVE_HOST = "www.payfast.co.za";

export type PayFastConfig = {
  merchantId: string;
  merchantKey: string;
  passphrase?: string;
  sandbox: boolean;
  host: string;
  notifyUrl: string;
  checkIp: boolean;
};

/** Reads the PayFast settings from the environment. Null when payments aren't configured. */
export function payfastConfig(): PayFastConfig | null {
  const merchantId = process.env.PAYFAST_MERCHANT_ID?.trim();
  const merchantKey = process.env.PAYFAST_MERCHANT_KEY?.trim();
  if (!merchantId || !merchantKey) return null;
  // Sandbox unless explicitly switched off, so a missing flag never takes real money.
  const sandbox = process.env.PAYFAST_SANDBOX?.trim().toLowerCase() !== "false";
  return {
    merchantId,
    merchantKey,
    passphrase: process.env.PAYFAST_PASSPHRASE?.trim() || undefined,
    sandbox,
    host: sandbox ? SANDBOX_HOST : LIVE_HOST,
    notifyUrl: process.env.PAYFAST_NOTIFY_URL?.trim() || appUrl("/api/payments/payfast/notify"),
    checkIp: process.env.PAYFAST_CHECK_IP?.trim().toLowerCase() !== "false",
  };
}

/** PHP's urlencode(), which is what PayFast signs with: upper-case hex, spaces as "+". */
export function pfEncode(value: string): string {
  return encodeURIComponent(value)
    .replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");
}

function paramString(pairs: [string, string][]): string {
  return pairs.map(([k, v]) => `${k}=${pfEncode(v)}`).join("&");
}

function md5(s: string): string {
  return createHash("md5").update(s).digest("hex");
}

function withPassphrase(params: string, passphrase?: string): string {
  return passphrase ? `${params}&passphrase=${pfEncode(passphrase)}` : params;
}

function sameHex(a: string, b: string): boolean {
  const x = Buffer.from(a.toLowerCase());
  const y = Buffer.from(b.toLowerCase());
  return x.length === y.length && timingSafeEqual(x, y);
}

// --- Checkout ---------------------------------------------------------------

export type PayFastRedirect = { action: string; fields: [string, string][] };

/**
 * The signed form that sends the buyer to PayFast. Field order matters: PayFast
 * signs the fields in the order they are listed in its docs, not alphabetically.
 */
export function checkoutForm(
  cfg: PayFastConfig,
  order: { reference: string; total: number; senderName: string; senderEmail: string; description: string },
): PayFastRedirect {
  const [first, ...rest] = order.senderName.trim().split(/\s+/);
  const fields: [string, string][] = (
    [
      ["merchant_id", cfg.merchantId],
      ["merchant_key", cfg.merchantKey],
      ["return_url", appUrl(`/checkout/return?ref=${encodeURIComponent(order.reference)}`)],
      ["cancel_url", appUrl(`/checkout?cancelled=${encodeURIComponent(order.reference)}`)],
      ["notify_url", cfg.notifyUrl],
      ["name_first", first.slice(0, 100)],
      ["name_last", rest.join(" ").slice(0, 100)],
      ["email_address", order.senderEmail.slice(0, 100)],
      ["m_payment_id", order.reference],
      ["amount", order.total.toFixed(2)], // whole rands in the DB; PayFast wants 2 decimals
      ["item_name", `Belinda Blossoms order ${order.reference}`],
      ["item_description", order.description.slice(0, 255)],
    ] as [string, string][]
  )
    .map(([k, v]) => [k, v.trim()] as [string, string])
    .filter(([, v]) => v !== "");

  fields.push(["signature", md5(withPassphrase(paramString(fields), cfg.passphrase))]);
  return { action: `https://${cfg.host}/eng/process`, fields };
}

// --- ITN --------------------------------------------------------------------

/** PayFast's published ITN source ranges (developers.payfast.co.za, "Ports and IP addresses"). */
const PAYFAST_RANGES: [string, number][] = [
  ["197.97.145.144", 28],
  ["41.74.179.192", 27],
  ["102.216.36.0", 28],
  ["102.216.36.128", 28],
  ["144.126.193.139", 32],
];

function ipv4ToInt(ip: string): number | null {
  const m = ip.match(/^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/i);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((p) => p > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function isPayFastIp(ip: string | null): boolean {
  if (!ip) return false;
  const n = ipv4ToInt(ip.trim());
  if (n === null) return false;
  return PAYFAST_RANGES.some(([base, bits]) => {
    const b = ipv4ToInt(base)!;
    const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
    return (n & mask) === (b & mask);
  });
}

/**
 * The caller's IP as reported by the proxy in front of the app (Vercel, Cloudflare,
 * nginx, a tunnel). Next.js route handlers don't expose the socket address.
 */
export function clientIp(headers: Headers): string | null {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null
  );
}

export type Itn = {
  data: Record<string, string>;
  /** The posted fields up to (not including) the signature, encoded as PayFast signs them. */
  params: string;
};

export function parseItn(body: string): Itn {
  const pairs: [string, string][] = [];
  let signature = "";
  for (const [k, v] of new URLSearchParams(body)) {
    if (k === "signature") {
      signature = v;
      break; // PayFast's reference code stops at the signature
    }
    pairs.push([k, v]);
  }
  const data = Object.fromEntries(pairs);
  data.signature = signature;
  return { data, params: paramString(pairs) };
}

export function validItnSignature(itn: Itn, passphrase?: string): boolean {
  const sig = itn.data.signature;
  return Boolean(sig) && sameHex(md5(withPassphrase(itn.params, passphrase)), sig);
}

/** Within a cent of what we asked for. */
export function amountMatches(expectedRands: number, amountGross: string | undefined): boolean {
  const got = Number(amountGross);
  return Number.isFinite(got) && Math.abs(expectedRands - got) <= 0.01;
}

/** Asks PayFast to confirm it sent this ITN. Throws on network errors so the caller can ask for a retry. */
export async function confirmWithPayFast(cfg: PayFastConfig, itn: Itn): Promise<boolean> {
  const res = await fetch(`https://${cfg.host}/eng/query/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: itn.params,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`PayFast validate returned HTTP ${res.status}`);
  return (await res.text()).trim() === "VALID";
}
