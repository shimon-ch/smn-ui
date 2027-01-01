import { useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Calendar,
  DateField,
  DatePicker,
  type DateRange,
  DateRangePicker,
  Form,
  RangeCalendar,
  TimeField,
} from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const part = (name: string, index = 0) => {
  const found = document.querySelectorAll<HTMLInputElement>(`[data-part=${name}]`)[index];
  if (!found) throw new Error(`${name} がない`);
  return found;
};
const reading = (index = 0) => document.querySelectorAll("[data-reading]")[index]?.textContent;
const active = () => document.activeElement?.getAttribute("data-date");
const click = (name: string | RegExp) => userEvent.click(page.getByRole("button", { name }));

test("年月日を打つと、曜日と和暦で返し、「2027-01-05」の形で送る", async () => {
  const changed = vi.fn<(value: string) => void>();
  await mount(
    <form>
      <DateField label="利用日" name="date" onValueChange={changed} />
    </form>,
  );
  await userEvent.fill(part("year"), "令和９");
  await userEvent.fill(part("month"), "１");
  expect(changed).not.toHaveBeenCalled();
  await userEvent.fill(part("day"), "5");
  expect(changed).toHaveBeenCalledExactlyOnceWith("2027-01-05");
  expect(reading()).toBe("2027年1月5日火曜日(令和9年)");
  await userEvent.keyboard("{Tab}");
  expect([part("year").value, part("month").value]).toEqual(["2027", "1"]);
  expect(new FormData(get(HTMLFormElement, "form")).get("date")).toBe("2027-01-05");
});

test("打っている途中は直し方を出さず、欄を離れたら出す。途中のまま送れない", async () => {
  await mount(
    <form>
      <DateField label="利用日" max="2027-03-31" />
      <button type="submit">送る</button>
    </form>,
  );
  const form = get(HTMLFormElement, "form");
  expect(form.checkValidity()).toBe(true);
  await userEvent.fill(part("year"), "2027");
  await userEvent.click(part("month"));
  expect(reading()).toBe("");
  expect(form.checkValidity()).toBe(false);
  await userEvent.click(page.getByText("送る"));
  expect(reading()).toContain("すべて入れてください");
  await userEvent.fill(part("month"), "2");
  await userEvent.fill(part("day"), "30");
  part("day").blur();
  expect(reading()).toContain("ある日付");
  await userEvent.fill(part("month"), "4");
  part("month").blur();
  expect(reading()).toContain("選べる範囲");
  await userEvent.fill(part("month"), "3");
  expect(form.checkValidity()).toBe(true);
});

test("フォームを戻すと、初めの日付に戻る", async () => {
  const changed = vi.fn<(value: string) => void>();
  await mount(
    <form>
      <DateField defaultValue="2027-01-05" label="利用日" name="date" onValueChange={changed} />
      <button type="reset">戻す</button>
    </form>,
  );
  await userEvent.fill(part("day"), "6");
  expect(changed).toHaveBeenLastCalledWith("2027-01-06");
  await click("戻す");
  await vi.waitFor(() => expect(changed).toHaveBeenLastCalledWith("2027-01-05"));
  expect(part("day").value).toBe("5");
  expect(new FormData(get(HTMLFormElement, "form")).get("date")).toBe("2027-01-05");
});

test("React が動き始める前に打った日付を、消さずに受け取る", async () => {
  const changed = vi.fn<(value: string) => void>();
  await mount(<DateField label="利用日" name="date" onValueChange={changed} />, () => {
    for (const [name, value] of [
      ["year", "2027"],
      ["month", "1"],
      ["day", "5"],
    ] as const) {
      part(name).value = value;
      part(name).dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  expect(changed).toHaveBeenCalledExactlyOnceWith("2027-01-05");
  expect(part("year").value).toBe("2027");
  expect(get(HTMLInputElement, "[name=date]").value).toBe("2027-01-05");
});

test("値を React が持つとき、断った日付は元に戻る", async () => {
  function Weekday() {
    const [value, setValue] = useState("2027-01-05");
    return (
      <DateField
        label="利用日"
        onValueChange={(next) => {
          if (next !== "2027-01-09") setValue(next);
        }}
        value={value}
      />
    );
  }
  await mount(<Weekday />);
  await userEvent.fill(part("day"), "9");
  await vi.waitFor(() => expect(part("day").value).toBe("5"));
  await userEvent.fill(part("day"), "9");
  await vi.waitFor(() => expect(part("day").value).toBe("5"));
  await userEvent.fill(part("day"), "8");
  expect(reading()).toContain("1月8日");
});

test("生年月日の自動入力は、年月日に分けて受ける", async () => {
  await mount(<DateField autoComplete="bday" label="生年月日" />);
  expect(part("year").getAttribute("autocomplete")).toBe("bday-year");
  expect(part("day").getAttribute("autocomplete")).toBe("bday-day");
});

test("カレンダーを開くと入っている日にフォーカスし、選ぶと閉じて、ボタンへ戻る", async () => {
  const changed = vi.fn<(value: string) => void>();
  await mount(<DatePicker defaultValue="2027-01-05" label="利用日" onValueChange={changed} />);
  await click("カレンダーから選ぶ");
  await vi.waitFor(() => expect(active()).toBe("2027-01-05"));
  await userEvent.keyboard("{ArrowDown}{ArrowRight}");
  expect(active()).toBe("2027-01-13");
  await userEvent.keyboard("{PageDown}");
  expect(active()).toBe("2027-02-13");
  await userEvent.keyboard("{Enter}");
  expect(changed).toHaveBeenCalledExactlyOnceWith("2027-02-13");
  expect(isOpen(get(HTMLElement, "[role=dialog]"))).toBe(false);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("カレンダーから選ぶ");
  expect([part("month").value, part("day").value]).toEqual(["2", "13"]);
  expect(reading()).toContain("2月13日");
});

test("送った月は、開き直すと残らない", async () => {
  await mount(<DatePicker defaultValue="2027-01-05" label="利用日" />);
  await click("カレンダーから選ぶ");
  await click("次の月");
  await click("次の月");
  expect(page.getByRole("grid", { name: "2027年3月" }).query()).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await click("カレンダーから選ぶ");
  expect(page.getByRole("grid", { name: "2027年1月" }).query()).not.toBeNull();
});

test("選べない日にも移れるが、選べない。範囲の外へは移れない", async () => {
  const changed = vi.fn<(value: string) => void>();
  await mount(
    <Calendar
      aria-label="利用日"
      defaultValue="2027-01-05"
      isDateUnavailable={(date) => date === "2027-01-06"}
      max="2027-01-20"
      min="2027-01-04"
      onValueChange={changed}
    />,
  );
  get(HTMLElement, "[data-date='2027-01-05']").focus();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  expect(active()).toBe("2027-01-06");
  expect(changed).not.toHaveBeenCalled();
  await userEvent.keyboard("{PageDown}");
  expect(active()).toBe("2027-01-20");
  await userEvent.keyboard("{ArrowRight}");
  expect(active()).toBe("2027-01-20");
  await userEvent.keyboard("{Enter}");
  expect(changed).toHaveBeenCalledExactlyOnceWith("2027-01-20");
  const next = page.getByRole("button", { name: "次の月" });
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(get(HTMLElement, "[data-date='2027-01-12']"));
  await userEvent.click(next, { force: true });
  expect(document.querySelector("[data-date][tabindex='0']")?.textContent).toBe("12");
  expect(page.getByRole("grid", { name: "2027年1月" }).query()).not.toBeNull();
});

test("月と年を選んで移れる。月を移したことを伝える", async () => {
  await mount(<Calendar aria-label="利用日" defaultValue="2027-01-31" />);
  const status = get(HTMLElement, "[role=status]");
  expect(status.textContent).toBe("");
  await userEvent.selectOptions(page.getByRole("combobox", { name: "月" }), "2");
  expect(status.textContent).toBe("2027年2月");
  expect(document.querySelector("[data-date][tabindex='0']")?.textContent).toBe("28");
  await userEvent.selectOptions(page.getByRole("combobox", { name: "年" }), "2030年(令和12年)");
  expect(status.textContent).toBe("2030年2月");
});

test("外から値が変わると、その月へ移る。自分で選んだ日からは動かない", async () => {
  function Outside() {
    const [value, setValue] = useState("2027-01-05");
    return (
      <>
        <Calendar aria-label="利用日" onValueChange={setValue} value={value} />
        <button onClick={() => setValue("2027-05-01")} type="button">
          5月にする
        </button>
      </>
    );
  }
  await mount(<Outside />);
  await click("次の月");
  await userEvent.click(get(HTMLElement, "[data-date='2027-02-10']"));
  expect(page.getByRole("grid", { name: "2027年2月" }).query()).not.toBeNull();
  await click("5月にする");
  await expect.element(page.getByRole("grid", { name: "2027年5月" })).toBeVisible();
});

test("値がなければ今日の月を開き、今日と選んだ日を名前に含める", async () => {
  await mount(<Calendar aria-label="利用日" />);
  const today = get(HTMLElement, "[data-today]");
  expect(today.getAttribute("aria-label")).toMatch(/^今日、\d+月\d+日.曜日$/);
  expect(today.tabIndex).toBe(0);
  await userEvent.click(today);
  expect(today.getAttribute("aria-label")).toMatch(/^今日、.+、選択中$/);
  expect(today.closest("td")?.getAttribute("aria-selected")).toBe("true");
});

test("期間は、どちらの日から選んでもよい。Esc で選びかけをやめる", async () => {
  const changed = vi.fn<(value: DateRange) => void>();
  await mount(
    <RangeCalendar
      aria-label="期間"
      defaultValue={{ start: "2027-01-05", end: "2027-01-07" }}
      onValueChange={changed}
    />,
  );
  const selected = () => document.querySelectorAll("td[aria-selected=true]").length;
  expect(selected()).toBe(3);
  await userEvent.click(get(HTMLElement, "[data-date='2027-01-20']"));
  expect(selected()).toBe(1);
  await userEvent.keyboard("{Escape}");
  expect(selected()).toBe(3);
  await userEvent.click(get(HTMLElement, "[data-date='2027-01-20']"));
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(selected()).toBe(3);
  expect(document.activeElement?.getAttribute("aria-label")).toContain("開始日");
  await userEvent.keyboard("{Enter}");
  expect(changed).toHaveBeenCalledExactlyOnceWith({ start: "2027-01-18", end: "2027-01-20" });
});

test("期間の選びかけで Esc を押しても、カレンダーは閉じない。もう一度で閉じる", async () => {
  await mount(
    <DateRangePicker defaultValue={{ start: "2027-01-05", end: "2027-01-07" }} label="滞在" />,
  );
  await click("カレンダーから選ぶ");
  await vi.waitFor(() => expect(active()).toBe("2027-01-05"));
  await userEvent.keyboard("{Enter}{Escape}");
  const dialog = get(HTMLElement, "[role=dialog]");
  expect(isOpen(dialog)).toBe(true);
  await userEvent.keyboard("{Escape}");
  expect(isOpen(dialog)).toBe(false);
});

test("カレンダーで選んだ期間が、2つの欄に入る。終わりが前になったら知らせる", async () => {
  const changed = vi.fn<(value: DateRange) => void>();
  await mount(
    <form>
      <DateRangePicker
        defaultValue={{ start: "2027-01-05", end: "2027-01-07" }}
        endName="to"
        label="滞在"
        onValueChange={changed}
        startName="from"
      />
    </form>,
  );
  await click("カレンダーから選ぶ");
  await userEvent.click(get(HTMLElement, "[data-date='2027-01-20']"));
  await userEvent.click(get(HTMLElement, "[data-date='2027-01-22']"));
  expect(changed).toHaveBeenCalledExactlyOnceWith({ start: "2027-01-20", end: "2027-01-22" });
  expect([part("day", 0).value, part("day", 1).value]).toEqual(["20", "22"]);
  const data = new FormData(get(HTMLFormElement, "form"));
  expect([data.get("from"), data.get("to")]).toEqual(["2027-01-20", "2027-01-22"]);
  await userEvent.fill(part("day", 0), "25");
  await vi.waitFor(() => expect(reading(1)).toContain("開始日と同じか"));
  expect(changed).toHaveBeenLastCalledWith({ start: "2027-01-25", end: "" });
  expect(part("day", 1).value).toBe("22");
  await userEvent.fill(part("day", 0), "21");
  await vi.waitFor(() =>
    expect(changed).toHaveBeenLastCalledWith({ start: "2027-01-21", end: "2027-01-22" }),
  );
});

test("時刻は、標準の欄で受ける", async () => {
  await mount(<TimeField defaultValue="09:30" label="開始時刻" name="time" />);
  const input = get(HTMLInputElement, "input[type=time]");
  expect(input.labels?.[0]?.textContent).toContain("開始時刻");
  await userEvent.fill(input, "18:05");
  expect(input.value).toBe("18:05");
});

test("axe で違反がない", async () => {
  const main = await mount(
    <>
      <DatePicker
        defaultValue="2027-01-05"
        description="例: 2027年1月5日"
        error="休みの日です"
        isDateUnavailable={(date) => date === "2027-01-06"}
        label="利用日"
        required
      />
      <DateRangePicker label="滞在" />
      <RangeCalendar
        aria-label="期間"
        defaultValue={{ start: "2027-01-05", end: "2027-01-07" }}
        min="2027-01-03"
      />
      <TimeField label="開始時刻" />
    </>,
  );
  await userEvent.click(page.getByRole("button", { name: "カレンダーから選ぶ" }).first());
  expect(await violations(main)).toEqual([]);
});

test("日付と月の表は、ほかの言葉でも書ける", async () => {
  await mount(<DatePicker defaultValue="2027-01-05" label="Date" locale="en-US" />);
  expect(reading()).toBe("Tuesday, January 5, 2027");
  await userEvent.click(page.getByRole("button", { name: "カレンダーから選ぶ" }));
  await expect.element(page.getByRole("grid", { name: "January 2027" })).toBeVisible();
  await expect.element(page.getByRole("button", { name: "Wednesday, January 6" })).toBeVisible();
  await userEvent.click(page.getByRole("button", { name: "Wednesday, January 6" }));
  await expect.poll(() => reading()).toBe("Wednesday, January 6, 2027");
});

test("時刻の欄は、どのブラウザでも、フォーカスの輪が出る", async () => {
  await mount(<TimeField label="開始時刻" />);
  const input = get(HTMLInputElement, "input[type=time]");
  expect(getComputedStyle(input).outlineStyle).toBe("none");
  await userEvent.click(input);
  expect(document.activeElement).toBe(input);
  expect(getComputedStyle(input).outlineStyle).toBe("solid");
});

const invalid = () => ["year", "month", "day"].map((name) => part(name).ariaInvalid);

test("読めない日付は、欄を離れると誤りとして伝わり、打ち直すと消える", async () => {
  await mount(<DateField label="利用日" />);
  expect(invalid()).toEqual(["false", "false", "false"]);
  await userEvent.fill(part("year"), "2027");
  expect(invalid()).toEqual(["false", "false", "false"]);
  part("year").blur();
  expect(invalid()).toEqual(["true", "true", "true"]);
  await userEvent.fill(part("month"), "1");
  expect(invalid()).toEqual(["false", "false", "false"]);
});

function Trip() {
  const [failed, setFailed] = useState(false);
  return (
    <Form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setFailed(!failed);
      }}
    >
      <DateField error={failed ? "混み合う日です" : undefined} label="利用日" />
      <button type="submit">送る</button>
    </Form>
  );
}

test("使う側の誤りと、読めない日付の誤りを、どちらも伝える", async () => {
  await mount(<Trip />);
  await click("送る");
  await expect.poll(invalid).toEqual(["true", "true", "true"]);
  await click("送る");
  await expect.poll(invalid).toEqual(["false", "false", "false"]);
  // 欄にいたまま送っても、読めない日付に気づける
  await userEvent.fill(part("year"), "2027");
  await userEvent.click(part("month"));
  await userEvent.keyboard("{Enter}{Enter}");
  await expect.poll(invalid).toEqual(["true", "true", "true"]);
  await expect.poll(() => document.activeElement).toBe(part("year"));
});
