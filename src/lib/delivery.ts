// Delivery rules. Pure functions so the checkout can show live fees in the
// browser and the server can re-validate the same rules on submit.

export const TIME_ZONE = "Africa/Johannesburg";
export const SAME_DAY_CUTOFF_HOUR = 14;
export const COLLECT_CUTOFF_HOUR = 16;
export const FREE_DELIVERY_THRESHOLD = 1200;
export const REGIONAL_SURCHARGE = 60;
export const MAX_DAYS_AHEAD = 90;

export const CITIES = [
  { id: "johannesburg", name: "Johannesburg", metro: true, midnight: true },
  { id: "pretoria", name: "Pretoria", metro: true, midnight: false },
  { id: "cape-town", name: "Cape Town", metro: true, midnight: true },
  { id: "durban", name: "Durban", metro: true, midnight: false },
  { id: "gqeberha", name: "Gqeberha", metro: false, midnight: false },
  { id: "bloemfontein", name: "Bloemfontein", metro: false, midnight: false },
  { id: "east-london", name: "East London", metro: false, midnight: false },
  { id: "other", name: "Elsewhere in South Africa", metro: false, midnight: false },
] as const;

export type CityId = (typeof CITIES)[number]["id"];

export const WINDOWS = {
  morning: "Morning, 8am to 12pm",
  afternoon: "Afternoon, 12pm to 5pm",
} as const;

export type WindowId = keyof typeof WINDOWS;

export const DELIVERY_OPTIONS = [
  {
    id: "same-day",
    name: "Same day",
    fee: 149,
    summary: "Order by 2pm, Monday to Saturday, and it arrives today between 9am and 6pm.",
  },
  {
    id: "next-day",
    name: "Next day",
    fee: 99,
    summary: "Arrives tomorrow between 9am and 5pm. Sunday orders arrive Monday.",
  },
  {
    id: "scheduled",
    name: "Choose a date",
    fee: 99,
    summary: "Any delivery day up to three months ahead, 9am to 5pm.",
  },
  {
    id: "timed",
    name: "Timed window",
    fee: 179,
    summary: "Pick a date and a morning or afternoon window. Ideal for services and surprises.",
  },
  {
    id: "midnight",
    name: "Midnight surprise",
    fee: 299,
    summary: "Delivered between 11pm and midnight. Johannesburg and Cape Town only.",
  },
  {
    id: "collect",
    name: "Collect from the studio",
    fee: 0,
    summary: "Ready in two hours at our Rosebank studio, Johannesburg. Monday to Saturday, until 6pm.",
  },
] as const;

export type DeliveryOptionId = (typeof DELIVERY_OPTIONS)[number]["id"];

export function getOption(id: string) {
  return DELIVERY_OPTIONS.find((o) => o.id === id);
}

export function getCity(id: string) {
  return CITIES.find((c) => c.id === id);
}

export type SaNow = { date: string; hour: number; minute: number; weekday: number };

/** Current calendar date and time in South Africa, regardless of where the code runs. */
export function saNow(now: Date = new Date()): SaNow {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  return {
    date,
    hour: Number(get("hour")) % 24,
    minute: Number(get("minute")),
    weekday: weekdayOf(date),
  };
}

export function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

/** 0 = Sunday */
export function weekdayOf(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function daysBetween(fromYmd: string, toYmd: string): number {
  const [y1, m1, d1] = fromYmd.split("-").map(Number);
  const [y2, m2, d2] = toYmd.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

function nextNonSunday(ymd: string): string {
  return weekdayOf(ymd) === 0 ? addDays(ymd, 1) : ymd;
}

export type Availability = {
  available: boolean;
  reason?: string;
  /** Set when the option has one possible date (same day, next day). */
  fixedDate?: string;
  earliestDate: string;
  latestDate: string;
  needsDate: boolean;
  needsWindow: boolean;
  allowSunday: boolean;
};

export function availability(optionId: string, cityId: string, now: SaNow = saNow()): Availability {
  const city = getCity(cityId);
  const today = now.date;
  const latestDate = addDays(today, MAX_DAYS_AHEAD);
  const base = { latestDate, needsDate: false, needsWindow: false, allowSunday: false };

  switch (optionId as DeliveryOptionId) {
    case "same-day": {
      if (city && !city.metro)
        return { ...base, available: false, reason: "Same-day delivery covers Johannesburg, Pretoria, Cape Town and Durban.", earliestDate: today };
      if (now.weekday === 0)
        return { ...base, available: false, reason: "We don't deliver on Sundays. Choose next day for Monday.", earliestDate: today };
      if (now.hour >= SAME_DAY_CUTOFF_HOUR)
        return { ...base, available: false, reason: "Today's 2pm cut-off has passed. Next day is the quickest option.", earliestDate: today };
      return { ...base, available: true, fixedDate: today, earliestDate: today };
    }
    case "next-day": {
      if (city && !city.metro)
        return { ...base, available: false, reason: "Regional deliveries take 2 to 3 working days. Choose a date instead.", earliestDate: today };
      const date = nextNonSunday(addDays(today, 1));
      return { ...base, available: true, fixedDate: date, earliestDate: date };
    }
    case "scheduled": {
      const lead = city && !city.metro ? 3 : 1;
      return { ...base, available: true, needsDate: true, earliestDate: nextNonSunday(addDays(today, lead)) };
    }
    case "timed": {
      if (city && !city.metro)
        return { ...base, available: false, reason: "Timed windows are available in our metro areas only.", earliestDate: today };
      return { ...base, available: true, needsDate: true, needsWindow: true, earliestDate: nextNonSunday(addDays(today, 1)) };
    }
    case "midnight": {
      if (city && !city.midnight)
        return { ...base, available: false, reason: "Midnight surprises run in Johannesburg and Cape Town only.", earliestDate: today };
      const earliest = now.hour < SAME_DAY_CUTOFF_HOUR ? today : addDays(today, 1);
      return { ...base, available: true, needsDate: true, allowSunday: true, earliestDate: earliest };
    }
    case "collect": {
      let earliest = now.hour < COLLECT_CUTOFF_HOUR ? today : addDays(today, 1);
      earliest = nextNonSunday(earliest);
      return { ...base, available: true, needsDate: true, earliestDate: earliest };
    }
    default:
      return { ...base, available: false, reason: "Choose a delivery option.", earliestDate: today };
  }
}

export function deliveryFee(optionId: string, cityId: string, subtotal: number, freeDeliveryPerk = false): number {
  const option = getOption(optionId);
  if (!option) return 0;
  if (option.id === "collect") return 0;
  const city = getCity(cityId);
  const regional = city && !city.metro ? REGIONAL_SURCHARGE : 0;
  if (option.id !== "midnight" && freeDeliveryPerk) return 0;
  if ((option.id === "next-day" || option.id === "scheduled") && subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return option.fee + regional;
}

export type DeliveryChoice = { option: string; city: string; date?: string; window?: string };

/** Returns the confirmed delivery date, or an error message. */
export function resolveDelivery(choice: DeliveryChoice, now: SaNow = saNow()): { date: string } | { error: string } {
  const a = availability(choice.option, choice.city, now);
  if (!a.available) return { error: a.reason ?? "That delivery option isn't available." };
  if (a.fixedDate) return { date: a.fixedDate };
  const date = choice.date ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Choose a delivery date." };
  if (date < a.earliestDate) return { error: "That date is too soon for this delivery option." };
  if (date > a.latestDate) return { error: "We take orders up to three months ahead." };
  if (!a.allowSunday && weekdayOf(date) === 0) return { error: "We don't deliver on Sundays. Choose another day." };
  if (a.needsWindow && !(choice.window && choice.window in WINDOWS)) return { error: "Choose a morning or afternoon window." };
  return { date };
}
