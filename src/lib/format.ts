const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 30 * DAY_MS;
const YEAR_MS = 365 * DAY_MS;

export function formatCount(n: number) {
  if (n >= 1_000_000) {
    const value = n / 1_000_000;
    const text = value >= 10 ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "");
    return `${text}M`;
  }
  if (n >= 1_000) {
    const value = n / 1_000;
    const text = value >= 10 ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "");
    return `${text}K`;
  }
  return String(n);
}

export function parseViewCount(raw: string | number): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const text = String(raw)
    .trim()
    .toLowerCase()
    .replace(/,/g, "")
    .replace(/\s*views?\s*/g, " ")
    .trim();
  const match = text.match(/^([\d.]+)\s*([kmb])?$/i);
  if (!match) {
    const digits = text.replace(/[^0-9]/g, "");
    return digits ? Number.parseInt(digits, 10) : 0;
  }
  const value = Number.parseFloat(match[1]);
  const suffix = (match[2] ?? "").toLowerCase();
  const scale = suffix === "b" ? 1_000_000_000 : suffix === "m" ? 1_000_000 : suffix === "k" ? 1_000 : 1;
  return Math.max(0, Math.round(value * scale));
}

export function formatViewLabel(count: number) {
  return `${formatCount(count)} views`;
}

export function parseUploadedAgo(raw: string, from = new Date()): Date {
  const text = raw.trim().toLowerCase();
  if (!text || text === "just now") {
    return from;
  }
  const match = text.match(/^(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/);
  if (!match) {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? from : parsed;
  }
  const amount = Number.parseInt(match[1], 10);
  const unit = match[2];
  const ms =
    unit === "year"
      ? YEAR_MS
      : unit === "month"
        ? MONTH_MS
        : unit === "week"
          ? WEEK_MS
          : unit === "day"
            ? DAY_MS
            : unit === "hour"
              ? HOUR_MS
              : MINUTE_MS;
  return new Date(from.getTime() - amount * ms);
}

export function formatUploadedAgo(at: Date | string | number): string {
  const date = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(date.getTime())) {
    return "just now";
  }
  const elapsed = Math.max(0, Date.now() - date.getTime());
  const units = [
    ["year", YEAR_MS],
    ["month", MONTH_MS],
    ["week", WEEK_MS],
    ["day", DAY_MS],
    ["hour", HOUR_MS],
    ["minute", MINUTE_MS],
  ] as const;
  for (const [name, ms] of units) {
    if (elapsed >= ms) {
      const count = Math.floor(elapsed / ms);
      return `${count} ${name}${count === 1 ? "" : "s"} ago`;
    }
  }
  return "just now";
}

export function toDatetimeLocalValue(at: Date | string | number): string {
  const date = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatSubscriberLabel(count: number) {
  return `${formatCount(count)} subscribers`;
}

export function formatVideoLabel(count: number) {
  return `${formatCount(count)} ${count === 1 ? "video" : "videos"}`;
}
