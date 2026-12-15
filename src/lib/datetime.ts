const jakartaDateTimeFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getJakartaDateTimeLocal(date = new Date()): string {
  const parts = jakartaDateTimeFormatter.formatToParts(date);
  const values: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
  for (const part of parts) {
    values[part.type] = part.value;
  }

  const { year, month, day, hour, minute } = values;
  if (!year || !month || !day || !hour || !minute) {
    throw new Error("Could not format the Jakarta date and time.");
  }

  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function parseJakartaDateTimeLocal(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}:00+07:00`);
  if (
    Number.isNaN(date.getTime()) ||
    getJakartaDateTimeLocal(date) !== value
  ) {
    return null;
  }

  return date;
}

export function getJakartaMonth(date = new Date()): string {
  return getJakartaDateTimeLocal(date).slice(0, 7);
}

export function getJakartaDateKey(date: Date): string {
  return getJakartaDateTimeLocal(date).slice(0, 10);
}

export function getJakartaMonthRange(
  value: string,
): { start: string; end: string } | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return null;
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  if (year === 0) {
    return null;
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];
  const start = new Date(`${value}-01T00:00:00+07:00`);

  if (Number.isNaN(start.getTime()) || daysInMonth === undefined) {
    return null;
  }

  const end = new Date(start.getTime() + daysInMonth * 24 * 60 * 60 * 1000);
  return { start: start.toISOString(), end: end.toISOString() };
}
