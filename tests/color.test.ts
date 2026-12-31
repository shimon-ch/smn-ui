import { expect, test } from "vite-plus/test";
import { acceptsFile, describeColor, formatColor, parseColor } from "../src/aria/index.ts";

test.each([
  ["#1f62d0", "#1f62d0"],
  ["1F62D0", "#1f62d0"],
  ["#abc", "#aabbcc"],
  ["#1f62d080", "#1f62d080"],
  [" ＃ＦＦ８８００ ", "#ff8800"],
  ["#000", "#000000"],
  ["#ffff", "#ffffff"],
])("parseColor: %s を %s と読む", (text, hex) => {
  const color = parseColor(text);
  expect(color && formatColor(color)).toBe(hex);
});

test.each(["", "#12", "#12345", "#1f62dg", "青", "#1234567"])("parseColor: %s は読まない", (text) =>
  expect(parseColor(text)).toBeNull(),
);

test("formatColor: どの色も、読んで書くと元に戻る", () => {
  for (let value = 0; value < 0x1000000; value += 4099) {
    const hex = `#${value.toString(16).padStart(6, "0")}`;
    const color = parseColor(hex);
    expect(color && formatColor(color)).toBe(hex);
  }
});

test.each([
  ["#ffffff", "白"],
  ["#000000", "黒"],
  ["#808080", "灰色"],
  ["#ff0000", "赤"],
  ["#ff8800", "オレンジ"],
  ["#ffff00", "黄"],
  ["#88ff00", "黄緑"],
  ["#00aa44", "緑"],
  ["#009999", "青緑"],
  ["#1f62d0", "青"],
  ["#0a1a4a", "暗い青"],
  ["#cfe0ff", "薄い青"],
  ["#800080", "紫"],
  ["#ffb0c0", "ピンク"],
  ["#7a4a1a", "茶色"],
  ["#ff000080", "赤、不透明度50%"],
])("describeColor: %s は「%s」", (hex, name) => {
  const color = parseColor(hex);
  expect(color && describeColor(color)).toBe(name);
});

test("acceptsFile: 拡張子、種類、種類の組を、大文字でも読む", () => {
  const photo = { name: "写真.JPG", type: "image/jpeg" };
  expect(acceptsFile(photo, "")).toBe(true);
  expect(acceptsFile(photo, ".png, .jpg")).toBe(true);
  expect(acceptsFile(photo, "image/*")).toBe(true);
  expect(acceptsFile(photo, "image/jpeg")).toBe(true);
  expect(acceptsFile(photo, "image/png,.pdf")).toBe(false);
  expect(acceptsFile({ name: "imagejpg", type: "" }, ".jpg,image/*")).toBe(false);
});
