// No thousands separator anywhere: a year like 2015 must read ۲۰۱۵, not ۲٬۰۱۵.
const faNumberFormatter = new Intl.NumberFormat("fa-IR", { useGrouping: false });

const faDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const enDateFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function toUtcDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

export function formatFaNumber(value: number): string {
  return faNumberFormatter.format(value);
}

/** Kept as a named helper for years and other codes that read as labels. */
export function formatFaDigits(value: number): string {
  return faNumberFormatter.format(value);
}

export function formatFaDate(isoDate: string): string {
  return faDateFormatter.format(toUtcDate(isoDate));
}

export function formatEnDate(isoDate: string): string {
  return enDateFormatter.format(toUtcDate(isoDate));
}

export function formatYear(isoDate: string): string {
  return isoDate.slice(0, 4);
}

export function formatFaYear(isoDate: string): string {
  return formatFaDigits(Number(isoDate.slice(0, 4)));
}

export function formatRuntime(minutes: number): string {
  return `${formatFaNumber(minutes)} دقیقه`;
}

export function formatEpisodes(count: number): string {
  return `${formatFaNumber(count)} قسمت`;
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/[^\p{L}\s.'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }

  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

export function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 100000;
  }

  return hash;
}
