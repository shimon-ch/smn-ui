/** 日本語入力のまま打つと入る文字。NFKC では変わらないものだけを並べる */
const REPLACEMENTS: readonly (readonly [RegExp, string])[] = [
  // 長音、ダッシュ、数学のマイナス。どれも「-」のつもりで打たれる
  [/^[ー‐‑–—−]/, "-"],
  [/。/g, "."],
  [/、/g, ","],
];

const GROUPED = /^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/;
const PLAIN = /^[+-]?(\d+\.?\d*|\.\d+)$/;

/** 全角や桁区切りを含む文を数にする。数と読めないときは `null` */
export function parseNumber(text: string): number | null {
  let plain = text.normalize("NFKC").trim();
  for (const [from, to] of REPLACEMENTS) plain = plain.replace(from, to);
  if (GROUPED.test(plain)) plain = plain.replaceAll(",", "");
  return PLAIN.test(plain) ? Number(plain) : null;
}

/** 送信できる形。桁区切りも指数も付けない */
export const formatNumber = (value: number | null | undefined): string =>
  value == null
    ? ""
    : value.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 20 });

export interface NumberRange {
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  readonly step?: number | undefined;
}

const decimals = (value: number): number => formatNumber(value).split(".")[1]?.length ?? 0;

/** 1段進めた値。刻みに合わない値からは、進む向きで最初に合う値へ移る */
export function stepNumber(
  value: number | null,
  direction: 1 | -1,
  { min, max, step = 1 }: NumberRange,
): number {
  // 0.1 + 0.2 のような誤差を避けるため、整数に直して数える
  const scale = 10 ** Math.max(...[value, min, max, step].map((n) => decimals(n ?? 0)));
  const whole = (n: number) => Math.round(n * scale);
  const size = whole(step);
  const base = whole(min ?? 0);
  const lowest = min === undefined ? -Infinity : 0;
  const highest = max === undefined ? Infinity : Math.floor((whole(max) - base) / size);
  const clamp = (n: number) => Math.min(Math.max(n, lowest), highest);

  // 空からは、増やすなら下限、減らすなら上限から始める
  if (value === null) {
    const start = direction === 1 ? lowest : highest;
    return (clamp(Number.isFinite(start) ? start : 0) * size + base) / scale;
  }
  const position = (whole(value) - base) / size;
  const next = direction === 1 ? Math.floor(position) + 1 : Math.ceil(position) - 1;
  return (clamp(next) * size + base) / scale;
}
