import { expect, test } from "vite-plus/test";
import { dropIndex, edgeSpeed } from "../src/aria/reorder.ts";
import { moveItem } from "../src/index.ts";

test.each([
  [0, 2, "bca"],
  [2, 0, "cab"],
  [0, 1, "bac"],
  [1, 1, "abc"],
])("moveItem: %i 番目を %i 番目へ動かす", (from, to, result) => {
  expect(moveItem(["a", "b", "c"], from, to).join("")).toBe(result);
});

test("dropIndex: 高さの違う項目でも、進む側の端が隣の中心を越えたところで入れ替わる", () => {
  const spans = [
    { top: 0, bottom: 20 },
    { top: 20, bottom: 120 },
    { top: 120, bottom: 140 },
  ];
  expect(dropIndex(spans, 0, 0)).toBe(0);
  expect(dropIndex(spans, 0, 49)).toBe(0);
  expect(dropIndex(spans, 0, 51)).toBe(1);
  expect(dropIndex(spans, 0, 111)).toBe(2);
  expect(dropIndex(spans, 2, -49)).toBe(2);
  expect(dropIndex(spans, 2, -51)).toBe(1);
  expect(dropIndex(spans, 2, -111)).toBe(0);
  // 高い項目は、低い隣とすぐ入れ替わる
  expect(dropIndex(spans, 1, 11)).toBe(2);
  expect(dropIndex(spans, 1, -11)).toBe(0);
});

test("edgeSpeed: 端に近いほど速く送る。真ん中では送らない", () => {
  const area = { top: 100, bottom: 500 };
  expect(edgeSpeed(300, area)).toBe(0);
  expect(edgeSpeed(140, area)).toBeLessThan(0);
  expect(edgeSpeed(110, area)).toBeLessThan(edgeSpeed(140, area));
  expect(edgeSpeed(490, area)).toBeGreaterThan(0);
  // 外へ出ても、それ以上は速くしない
  expect(edgeSpeed(2000, area)).toBe(edgeSpeed(500, area));
  // 低い一覧でも、真ん中は止まる
  expect(edgeSpeed(20, { top: 0, bottom: 40 })).toBe(0);
});
