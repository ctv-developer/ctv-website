const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

function getVietnamParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VIETNAM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value || "00";
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

function createVietnamDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
) {
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second) - VIETNAM_OFFSET_MS);
}

export function parsePriceDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  const raw = value.trim();
  if (!raw) return null;

  // Dữ liệu cũ được nhập theo chuẩn Việt Nam: dd-MM-yyyy hoặc dd/MM/yyyy.
  const vietnameseDate = raw.match(
    /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (vietnameseDate) {
    const [, day, month, year, hour = "0", minute = "0", second = "0"] = vietnameseDate;
    const parsed = createVietnamDate(
      Number(year),
      Number(month),
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  // ISO yyyy-MM-dd[THH:mm:ss] phải được xử lý tường minh để không lệch ngày do UTC.
  const isoLocalDate = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/,
  );
  if (isoLocalDate) {
    const [, year, month, day, hour = "0", minute = "0", second = "0"] = isoLocalDate;
    const parsed = createVietnamDate(
      Number(year),
      Number(month),
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  // Hỗ trợ dữ liệu legacy dạng: Sat Mar 07 2026 23:57:01 GMT+0700 (...).
  const timestamp = Date.parse(raw);
  return Number.isNaN(timestamp) ? null : new Date(timestamp);
}

export function getPriceTimestamp(value?: string | Date | null): number {
  return parsePriceDate(value)?.getTime() ?? Number.NEGATIVE_INFINITY;
}

export function getPriceDateKey(value?: string | Date | null): string {
  const date = parsePriceDate(value);
  if (!date) return "";
  const parts = getVietnamParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function getPriceDateTimeKey(value?: string | Date | null): string {
  const date = parsePriceDate(value);
  if (!date) return "";
  const parts = getVietnamParts(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function formatPriceDate(value?: string | Date | null, separator = "-"): string {
  const date = parsePriceDate(value);
  if (!date) return "Không rõ ngày";
  const parts = getVietnamParts(date);
  return `${parts.day}${separator}${parts.month}${separator}${parts.year}`;
}

export function isPriceActive(value?: string | Date | null, now = Date.now()): boolean {
  const timestamp = getPriceTimestamp(value);
  return Number.isFinite(timestamp) && timestamp <= now;
}
