import { expect, test } from "vite-plus/test";
import { matchesSearch, searchKey, withoutPendingRomaji } from "../src/aria/search.ts";

test("表記の違いをなくして探す", () => {
  expect(searchKey("ＡＢＣ　ﾀﾅｶ ヴ")).toBe("abcたなかゔ");
  expect(matchesSearch("タカハ", "高橋", "たかはし ゆい")).toBe(true);
  expect(matchesSearch("はしゆ", "高橋", "たかはし ゆい")).toBe(true);
  expect(matchesSearch("さとう", "高橋", "たかはし ゆい")).toBe(false);
  expect(matchesSearch("", "高橋")).toBe(true);
});

test("ローマ字入力の途中に残る字を除く", () => {
  expect(withoutPendingRomaji("たk")).toBe("た");
  expect(withoutPendingRomaji("ｔｋ")).toBe("");
  expect(withoutPendingRomaji("たか")).toBe("たか");
});
