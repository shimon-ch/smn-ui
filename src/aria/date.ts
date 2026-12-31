import { parseNumber } from "./number.ts";

/**
 * 日付は「2027-01-05」の形の文字で持つ。`<input type="date">` と同じ形で、時差で日がずれない。
 * 計算の間だけ、UTC の Date にする。
 */
const toDate = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const toText = (date: Date): string => date.toISOString().slice(0, 10);

const DAY = 86_400_000;

/** ない日(2月30日など)は `null` */
export function makeDate(year: number, month: number, day: number): string | null {
  if (![year, month, day].every(Number.isInteger) || year < 1000 || year > 9999) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? toText(date) : null;
}

export function splitDate(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [year = 0, month = 0, day = 0] = match.slice(1).map(Number);
  return makeDate(year, month, day) === null ? null : { year, month, day };
}

export const addDays = (iso: string, days: number): string =>
  toText(new Date(toDate(iso).getTime() + days * DAY));

/** 移った先にその日がなければ、その月の最後の日にする */
export function addMonths(iso: string, months: number): string {
  const date = toDate(iso);
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(date.getUTCDate(), last));
  return toText(first);
}

export const clampDate = (iso: string, min?: string, max?: string): string =>
  min !== undefined && iso < min ? min : max !== undefined && iso > max ? max : iso;

/** 週の始まり。0 は日曜日、1 は月曜日 */
export type FirstDay = 0 | 1;

const weekPosition = (iso: string, firstDay: FirstDay): number =>
  (toDate(iso).getUTCDay() - firstDay + 7) % 7;

/** その月の週。月の外は `null` */
export function monthWeeks(iso: string, firstDay: FirstDay): (string | null)[][] {
  const first = `${iso.slice(0, 8)}01`;
  const month = iso.slice(0, 7);
  const start = addDays(first, -weekPosition(first, firstDay));
  const weeks: (string | null)[][] = [];
  for (let week = start; week <= first || week.startsWith(month); week = addDays(week, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const day = addDays(week, i);
        return day.startsWith(month) ? day : null;
      }),
    );
  }
  return weeks;
}

/** 押したキーで移る先の日。移動のキーでなければ `null` */
export function nextDate(
  key: string,
  iso: string,
  { shift, rtl, firstDay }: { shift: boolean; rtl: boolean; firstDay: FirstDay },
): string | null {
  const forward = rtl ? -1 : 1;
  if (shift && key !== "PageUp" && key !== "PageDown") return null;
  switch (key) {
    case "ArrowLeft":
      return addDays(iso, -forward);
    case "ArrowRight":
      return addDays(iso, forward);
    case "ArrowUp":
      return addDays(iso, -7);
    case "ArrowDown":
      return addDays(iso, 7);
    case "Home":
      return addDays(iso, -weekPosition(iso, firstDay));
    case "End":
      return addDays(iso, 6 - weekPosition(iso, firstDay));
    case "PageUp":
      return addMonths(iso, shift ? -12 : -1);
    case "PageDown":
      return addMonths(iso, shift ? 12 : 1);
    default:
      return null;
  }
}

const ERAS: readonly (readonly [RegExp, number])[] = [
  [/^(?:令和|r)/i, 2019],
  [/^(?:平成|h)/i, 1989],
  [/^(?:昭和|s)/i, 1926],
  [/^(?:大正|t)/i, 1912],
  [/^(?:明治|m)/i, 1868],
];

/** 西暦4桁か、「令和9」「R9」「平成元年」を西暦の年にする */
export function parseYear(text: string): number | null {
  const plain = text.normalize("NFKC").trim().replace(/年$/, "").trim();
  for (const [era, first] of ERAS) {
    if (!era.test(plain)) continue;
    const rest = plain.replace(era, "").replace(/^\./, "").trim();
    const count = rest === "元" ? 1 : parseNumber(rest);
    return count !== null && Number.isInteger(count) && count > 0 ? first + count - 1 : null;
  }
  return /^\d{4}$/.test(plain) ? Number(plain) : null;
}

const formats = new Map<string, Intl.DateTimeFormat>();

/** 同じ書式を何度も作らない。1か月の表で、日ごとに作ると遅い */
export function formatDate(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const key = locale + JSON.stringify(options);
  const format =
    formats.get(key) ?? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  formats.set(key, format);
  return format.format(toDate(iso));
}

/** 「令和9年」 */
export const japaneseYear = (iso: string): string =>
  formatDate(iso, "ja-JP-u-ca-japanese", { era: "long", year: "numeric" });

/** 日本語では和暦を添える */
const withEra = (text: string, iso: string, locale: string): string =>
  locale.startsWith("ja") ? `${text}(${japaneseYear(iso)})` : text;

/** 「2027年(令和9年)」 */
export const describeYear = (iso: string, locale = "ja-JP"): string =>
  withEra(formatDate(iso, locale, { year: "numeric" }), iso, locale);

/** 「2027年1月5日火曜日(令和9年)」。打った日付を、曜日と和暦で確かめられるようにする */
export const describeDate = (iso: string, locale = "ja-JP"): string =>
  withEra(formatDate(iso, locale, { dateStyle: "full" }), iso, locale);

/** 使う人のいる場所での今日 */
export function today(): string {
  const now = new Date();
  return toText(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}
