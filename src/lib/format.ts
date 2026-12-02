// Formatting helpers shared by server and client components.

/** Whole-rand price, e.g. R1 299 (non-breaking space as thousands separator). */
export function rand(amount: number): string {
  const whole = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `R${whole}`;
}

export function csv(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export function toCsv(values: Iterable<string>): string {
  return Array.from(new Set(Array.from(values).map((v) => v.trim()).filter(Boolean))).join(",");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "2026-12-14" → "Mon 14 Dec" (dates are calendar dates, no time zone shift). */
export function prettyDate(ymd: string, withYear = false): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const base = `${WEEKDAYS[date.getUTCDay()]} ${d} ${MONTHS[m - 1]}`;
  return withYear ? `${base} ${y}` : base;
}

/** "12-14" → "14 December" */
export function prettyMonthDay(md: string): string {
  const [m, d] = md.split("-").map(Number);
  const long = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${d} ${long[m - 1]}`;
}

export function timeAgo(date: Date, now = new Date()): string {
  const s = Math.round((now.getTime() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return `${prettyDate(date.toISOString().slice(0, 10))}`;
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
