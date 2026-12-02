import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

function code(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

/** Human-friendly order reference, e.g. BB-7KQ2MX */
export function orderReference(): string {
  return `BB-${code(6)}`;
}

/** Unguessable token for a recipient's gift link (128 bits). */
export function giftLinkToken(): string {
  return randomBytes(16).toString("base64url");
}
