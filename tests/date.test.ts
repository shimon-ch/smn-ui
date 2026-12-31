import { expect, test } from "vite-plus/test";
import {
  addMonths,
  describeDate,
  type FirstDay,
  makeDate,
  monthWeeks,
  nextDate,
  parseYear,
  splitDate,
} from "../src/aria/index.ts";

test("ない日付は、日付にしない", () => {
  expect(makeDate(2028, 2, 29)).toBe("2028-02-29");
  expect(makeDate(2027, 2, 29)).toBeNull();
  expect(makeDate(2027, 13, 1)).toBeNull();
  expect(makeDate(27, 1, 1)).toBeNull();
  expect(makeDate(2027, 1.5, 1)).toBeNull();
  expect(splitDate("2027-02-30")).toBeNull();
  expect(splitDate("2027-1-5")).toBeNull();
  expect(splitDate("2027-01-05")).toEqual({ year: 2027, month: 1, day: 5 });
});

test.each([
  ["2027", 2027],
  ["２０２７年", 2027],
  ["令和9", 2027],
  ["令和９年", 2027],
  ["R9", 2027],
  ["r.9", 2027],
  ["平成元年", 1989],
  ["S50", 1975],
  ["昭和 50", 1975],
  ["大正1", 1912],
  ["明治45", 1912],
  ["27", null],
  ["令和", null],
  ["令和0", null],
  ["", null],
])("年 %s は %s", (text, year) => expect(parseYear(text)).toBe(year));

test("移った先の月にその日がなければ、月の最後の日にする", () => {
  expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
  expect(addMonths("2027-01-31", -11)).toBe("2026-02-28");
  expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
});

test("月の外を空けて、週ごとに並べる", () => {
  const weeks = monthWeeks("2027-01-15", 0);
  // 2027年1月1日は金曜日
  expect(weeks[0]).toEqual([null, null, null, null, null, "2027-01-01", "2027-01-02"]);
  expect(weeks).toHaveLength(6);
  expect(weeks[5]).toEqual(["2027-01-31", null, null, null, null, null, null]);
  expect(monthWeeks("2027-01-15", 1)[0]?.indexOf("2027-01-01")).toBe(4);
  expect(monthWeeks("2026-02-10", 0)).toHaveLength(4);
});

const plain: { shift: boolean; rtl: boolean; firstDay: FirstDay } = {
  shift: false,
  rtl: false,
  firstDay: 0,
};
const monday: typeof plain = { ...plain, firstDay: 1 };
test.each([
  ["ArrowLeft", plain, "2027-01-04"],
  ["ArrowRight", plain, "2027-01-06"],
  ["ArrowRight", { ...plain, rtl: true }, "2027-01-04"],
  ["ArrowUp", plain, "2026-12-29"],
  ["ArrowDown", plain, "2027-01-12"],
  ["Home", plain, "2027-01-03"],
  ["End", plain, "2027-01-09"],
  ["Home", monday, "2027-01-04"],
  ["PageUp", plain, "2026-12-05"],
  ["PageDown", { ...plain, shift: true }, "2028-01-05"],
  ["ArrowLeft", { ...plain, shift: true }, null],
  ["a", plain, null],
])("%s %o は %s", (key, options, to) => expect(nextDate(key, "2027-01-05", options)).toBe(to));

test("曜日と和暦を添える", () => {
  expect(describeDate("2027-01-05")).toBe("2027年1月5日火曜日(令和9年)");
  expect(describeDate("2019-05-01")).toBe("2019年5月1日水曜日(令和元年)");
  expect(describeDate("2019-04-30")).toBe("2019年4月30日火曜日(平成31年)");
});
