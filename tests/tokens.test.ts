import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const [standard = "", more = ""] = css.split("@media (prefers-contrast: more)");

type Scheme = "light" | "dark";

/** `light-dark(#…, #…)` で書いた色を読む */
function colors(text: string, scheme: Scheme): Map<string, string> {
  const pairs = text.matchAll(/--smn-color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g);
  return new Map(
    [...pairs].map(([, name = "", light = "", dark = ""]) => [
      name,
      scheme === "light" ? light : dark,
    ]),
  );
}

/** WCAG 2.2 の相対輝度 */
function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(a = "", b = ""): number {
  const [low = 0, high = 0] = [luminance(a), luminance(b)].toSorted((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const TEXT = ["text", "text-muted", "accent", "danger", "success", "warning"];

test.each<[Scheme, "標準" | "高いコントラスト", number, number]>([
  ["light", "標準", 4.5, 3],
  ["dark", "標準", 4.5, 3],
  ["light", "高いコントラスト", 7, 4.5],
  ["dark", "高いコントラスト", 7, 4.5],
])("%s、%s: 文字は %d 以上、欄の枠は %d 以上", (scheme, mode, text, line) => {
  const values = new Map([
    ...colors(standard, scheme),
    ...(mode === "標準" ? [] : colors(more, scheme)),
  ]);
  const grounds = ["background", "surface"].map((name) => values.get(name));
  for (const ground of grounds) {
    for (const name of TEXT) {
      expect(contrast(values.get(name), ground), name).toBeGreaterThanOrEqual(text);
    }
    expect(contrast(values.get("border-control"), ground)).toBeGreaterThanOrEqual(line);
    if (mode !== "標準") expect(contrast(values.get("border"), ground)).toBeGreaterThanOrEqual(3);
  }
});
