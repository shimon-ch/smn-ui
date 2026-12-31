import { expect, test } from "vite-plus/test";
import { formatNumber, parseNumber, stepNumber } from "../src/aria/index.ts";

test.each([
  ["１２", 12],
  ["－３", -3],
  // 日本語入力のまま打つと、「-」は長音に、「.」は句点になる
  ["ー３", -3],
  ["１。５", 1.5],
  ["１，２００", 1200],
  ["1、200", 1200],
  ["1,234,567.8", 1234567.8],
  [" 7 ", 7],
  ["1.", 1],
  ["", null],
  ["-", null],
  ["12名", null],
  ["1,2", null],
  ["1e3", null],
  ["十二", null],
])("%s を %s と読む", (text, value) => {
  expect(parseNumber(text)).toBe(value);
});

test("送れる形で書く", () => {
  expect(formatNumber(1234567.5)).toBe("1234567.5");
  expect(formatNumber(1e21)).toBe("1000000000000000000000");
  expect(formatNumber(null)).toBe("");
});

test("刻みに合わせて進め、端で止まる", () => {
  expect(stepNumber(0.1, 1, { step: 0.2 })).toBe(0.2);
  expect(stepNumber(0.2, 1, { step: 0.1 })).toBe(0.3);
  expect(stepNumber(12, 1, { min: 1, max: 12 })).toBe(12);
  expect(stepNumber(4, 1, { min: 1, step: 5 })).toBe(6);
  expect(stepNumber(8, -1, { min: 1, step: 5 })).toBe(6);
  expect(stepNumber(6, 1, { min: 1, max: 10, step: 5 })).toBe(6);
  expect(stepNumber(99, 1, { min: 1, max: 12 })).toBe(12);
  expect(stepNumber(null, 1, { min: 1, max: 12 })).toBe(1);
  expect(stepNumber(null, -1, { min: 1, max: 12 })).toBe(12);
  expect(stepNumber(null, 1, {})).toBe(0);
});
