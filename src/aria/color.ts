/** 色相は 0 から 360、ほかは 0 から 100 */
export interface Color {
  readonly hue: number;
  readonly saturation: number;
  readonly brightness: number;
  readonly alpha: number;
}

const HEX = /^#?(?:([\da-f]{3,4})|([\da-f]{6}|[\da-f]{8}))$/i;

/** `#1f62d0`、`#fff`、`#1f62d080` を読む。全角と、`#` の書き忘れも読む。読めなければ `null` */
export function parseColor(text: string): Color | null {
  const [, short, long] = HEX.exec(text.normalize("NFKC").trim()) ?? [];
  const digits = long ?? short?.replace(/./g, "$&$&");
  if (digits === undefined) return null;
  const [r = 0, g = 0, b = 0, a = 255] = [...digits.matchAll(/../g)].map(([pair]) =>
    Number.parseInt(pair, 16),
  );
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  const sector =
    span === 0
      ? 0
      : max === r
        ? ((g - b) / span + 6) % 6
        : max === g
          ? (b - r) / span + 2
          : (r - g) / span + 4;
  return {
    hue: sector * 60,
    saturation: max === 0 ? 0 : (span / max) * 100,
    brightness: (max / 255) * 100,
    alpha: (a / 255) * 100,
  };
}

/** 0 から 1 の赤、緑、青 */
function channels({ hue, saturation, brightness }: Color): [number, number, number] {
  const level = (offset: number) => {
    const k = (offset + hue / 60) % 6;
    return (brightness / 100) * (1 - (saturation / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return [level(5), level(3), level(1)];
}

/** 送れる形。透けるときだけ8桁にする */
export function formatColor(color: Color): string {
  const parts = [...channels(color), ...(color.alpha < 100 ? [color.alpha / 100] : [])];
  return `#${parts
    .map((part) =>
      Math.round(part * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** 見た目の明るさ、鮮やかさ、色相(OKLCH)。HSV では、黄と青が同じ明るさになる */
function perceive(color: Color): { light: number; chroma: number; hue: number } {
  const [r, g, b] = channels(color).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  if (r === undefined || g === undefined || b === undefined) return { light: 0, chroma: 0, hue: 0 };
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    light: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    chroma: Math.hypot(x, y),
    hue: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  };
}

/** その色相までを、その名前で呼ぶ */
const HUES: readonly (readonly [number, string])[] = [
  [12, "赤紫"],
  [45, "赤"],
  [80, "オレンジ"],
  [115, "黄"],
  [138, "黄緑"],
  [165, "緑"],
  [210, "青緑"],
  [278, "青"],
  [300, "青紫"],
  [335, "紫"],
  [360, "赤紫"],
];

/** 「暗い青」のような、見分けの手がかりになる名前。正確な色は、数で伝える */
export function describeColor(color: Color): string {
  const { light, chroma, hue } = perceive(color);
  const clear = color.alpha < 100 ? `、不透明度${Math.round(color.alpha)}%` : "";
  if (chroma < 0.02) {
    if (light > 0.97) return `白${clear}`;
    if (light < 0.2) return `黒${clear}`;
    return `${light > 0.8 ? "明るい灰色" : light < 0.45 ? "暗い灰色" : "灰色"}${clear}`;
  }
  const name = HUES.find(([to]) => hue <= to)?.[1] ?? "赤紫";
  if (light > 0.75 && (hue <= 30 || hue > 335)) return `ピンク${clear}`;
  if (light < 0.55 && hue > 45 && hue <= 80) return `茶色${clear}`;
  const tone =
    light > 0.8 && chroma < 0.13 ? "薄い" : light < 0.42 ? "暗い" : chroma < 0.07 ? "くすんだ" : "";
  return `${tone}${name}${clear}`;
}
