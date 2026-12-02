import { prisma } from "./db";

/** In-app notification, shown under the bell in the header and on the account page. */
export async function notify(userId: string, n: { title: string; body: string; href?: string }) {
  await prisma.notification.create({ data: { userId, ...n } });
}

/**
 * Email stub. Swap the body for your provider (Postmark, Resend, Amazon SES,
 * etc). It's called with plain text so templates can be added later without
 * touching the call sites.
 */
export async function sendEmail(to: string, subject: string, text: string) {
  if (process.env.NODE_ENV !== "production") {
    console.info(`\n[email] to: ${to}\n[email] subject: ${subject}\n${text}\n`);
  }
}

export function appUrl(path = "") {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
