import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Combobox, Dialog, DialogTrigger, Button, FilterableSelect } from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

const changed = vi.fn<(value: string) => void>();
beforeEach(() => changed.mockClear());
afterEach(async () => {
  vi.restoreAllMocks();
  await unmount();
});

const STAFF = [
  { value: "1", label: "高橋 結衣", reading: "たかはし ゆい" },
  { value: "2", label: "田中 健", reading: "たなか けん" },
  { value: "3", label: "Tom" },
];
const input = () => get(HTMLInputElement, "[role=combobox]");
const popup = () => get(HTMLElement, ".smn-combobox-popup");
const shown = () =>
  [...document.querySelectorAll<HTMLElement>("[role=option]")]
    .filter((option) => !option.hidden)
    .map((option) => option.textContent);
const active = () =>
  document.getElementById(input().getAttribute("aria-activedescendant") ?? "-")?.textContent;
const sent = () => new FormData(get(HTMLFormElement, "form")).get("staff");

const form = (
  <form onSubmit={(event) => event.preventDefault()}>
    <FilterableSelect
      defaultValue="2"
      label="担当"
      name="staff"
      onValueChange={changed}
      options={STAFF}
      required
    />
    <button type="reset">戻す</button>
  </form>
);

test("読みで絞り込み、矢印で移って Enter で選ぶ", async () => {
  const host = await mount(form);
  expect([input().value, sent()]).toEqual(["田中 健", "2"]);
  expect(await violations(host)).toEqual([]);
  await userEvent.fill(input(), "タカ");
  expect(shown()).toEqual(["高橋 結衣"]);
  expect(isOpen(popup())).toBe(true);
  expect(input().ariaExpanded).toBe("true");
  expect(await violations(host)).toEqual([]);
  await userEvent.keyboard("{ArrowDown}");
  expect(active()).toBe("高橋 結衣");
  await userEvent.keyboard("{Enter}");
  expect([input().value, sent(), isOpen(popup())]).toEqual(["高橋 結衣", "1", false]);
  expect(changed.mock.calls).toEqual([["1"]]);
});

test("開くと今の値から始まり、すべての候補が出る", async () => {
  await mount(form);
  await userEvent.keyboard("{Tab}{ArrowDown}");
  expect(shown()).toHaveLength(3);
  expect(active()).toBe("田中 健");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(active()).toBe("高橋 結衣");
  await userEvent.keyboard("{ArrowLeft}");
  expect(active()).toBeUndefined();
});

test("候補にない文字は、離れると前の値に戻る。空にすると空になる", async () => {
  await mount(form);
  await userEvent.fill(input(), "だれか");
  await expect.element(page.getByText("見つかりません").first()).toBeVisible();
  await vi.waitFor(() =>
    expect(get(HTMLElement, "[role=status]").textContent).toBe("見つかりません"),
  );
  await userEvent.keyboard("{Tab}");
  expect([input().value, sent(), isOpen(popup())]).toEqual(["田中 健", "2", false]);
  await userEvent.fill(input(), "ｔｏｍ");
  await userEvent.keyboard("{Tab}");
  expect([input().value, sent()]).toEqual(["Tom", "3"]);
  await userEvent.fill(input(), "");
  await userEvent.keyboard("{Tab}");
  expect([sent(), input().validity.valueMissing]).toEqual(["", true]);
  await userEvent.click(page.getByRole("button", { name: "戻す" }));
  await vi.waitFor(() => expect(sent()).toBe("2"));
  expect(changed.mock.calls.flat()).toEqual(["3", "", "2"]);
});

test("マウスで開いて選べ、ラベルを押しただけでは開かない", async () => {
  await mount(form);
  await userEvent.click(page.getByText("担当", { exact: true }));
  expect(document.activeElement).toBe(input());
  expect(isOpen(popup())).toBe(false);
  await userEvent.click(page.getByRole("button", { name: "候補を開く" }));
  expect(isOpen(popup())).toBe(true);
  await userEvent.click(page.getByRole("option", { name: "Tom" }));
  expect([input().value, sent(), isOpen(popup())]).toEqual(["Tom", "3", false]);
  expect(document.activeElement).toBe(input());
  await userEvent.click(input());
  expect(isOpen(popup())).toBe(true);
});

test("変換中は、かなになった分で探し、キーを奪わない", async () => {
  await mount(form);
  input().focus();
  input().value = "たk";
  input().dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
  expect(shown()).toEqual(["高橋 結衣", "田中 健"]);
  const down = new KeyboardEvent("keydown", {
    key: "ArrowDown",
    isComposing: true,
    bubbles: true,
    cancelable: true,
  });
  input().dispatchEvent(down);
  expect([down.defaultPrevented, active()]).toEqual([false, undefined]);
});

test("Dialog の中では、Esc は先に一覧だけを閉じる", async () => {
  await mount(
    <DialogTrigger>
      <Button>開く</Button>
      <Dialog title="予約">{form}</Dialog>
    </DialogTrigger>,
  );
  await userEvent.click(page.getByRole("button", { name: "開く" }));
  const dialog = get(HTMLDialogElement, "dialog");
  await vi.waitFor(() => expect(dialog.open).toBe(true));
  await userEvent.fill(input(), "た");
  await userEvent.keyboard("{Escape}");
  expect([isOpen(popup()), dialog.open, input().value]).toEqual([false, true, "田中 健"]);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(dialog.open).toBe(false));
});

function Controlled() {
  const [value, setValue] = useState("1");
  return (
    <>
      <FilterableSelect label="担当" onValueChange={setValue} options={STAFF} value={value} />
      <button onClick={() => setValue("3")} type="button">
        変える
      </button>
      <output>{value}</output>
    </>
  );
}

test("値を React が持てる", async () => {
  await mount(<Controlled />);
  await userEvent.click(page.getByRole("button", { name: "変える" }));
  expect(input().value).toBe("Tom");
  input().focus();
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{Enter}");
  expect(input().value).toBe("田中 健");
  await expect.element(page.getByRole("status").last()).toHaveTextContent("2");
});

test("Combobox: 候補にない文字も書け、候補がなければ閉じる", async () => {
  const typed = vi.fn<(value: string) => void>();
  await mount(
    <Combobox
      label="場所"
      onChange={(event) => typed(event.target.value)}
      options={[{ label: "店内", reading: "てんない" }, { label: "神社" }]}
    />,
  );
  await userEvent.fill(input(), "てん");
  expect(isOpen(popup())).toBe(true);
  await userEvent.keyboard("{ArrowDown}{Tab}");
  expect(input().value).toBe("店内");
  expect(typed).toHaveBeenLastCalledWith("店内");
  await userEvent.fill(input(), "海");
  expect(isOpen(popup())).toBe(false);
  await userEvent.keyboard("{Tab}");
  expect(input().value).toBe("海");
});

test("一覧は、自分の欄の下に、欄と同じ幅で出る", async () => {
  await mount(
    <>
      <FilterableSelect label="担当" options={STAFF} />
      <FilterableSelect label="別の欄" options={STAFF} />
    </>,
  );
  await userEvent.keyboard("{Tab}{ArrowDown}");
  const field = input().getBoundingClientRect();
  const list = popup().getBoundingClientRect();
  expect(list.top - field.bottom).toBeCloseTo(4, 0);
  expect(list.left).toBeCloseTo(field.left, 0);
  expect(list.width).toBeCloseTo(field.width, 0);
});

test("候補が多くて一覧がはみ出しても、Tab は次の欄へ移る", async () => {
  await mount(
    <>
      <Combobox
        label="番号"
        options={Array.from({ length: 40 }, (_, index) => ({ label: `${index + 1}番` }))}
      />
      <button type="button">次</button>
    </>,
  );
  await userEvent.keyboard("{Tab}{ArrowUp}");
  expect(active()).toBe("40番");
  await userEvent.keyboard("{ArrowLeft}{Tab}");
  expect(document.activeElement?.textContent).toBe("次");
});

test("親が断った選択は、欄に残らない", async () => {
  await mount(
    <>
      <FilterableSelect label="担当" onValueChange={changed} options={STAFF} value="1" />
      <Combobox label="場所" onChange={() => {}} options={[{ label: "店内" }]} value="神社" />
    </>,
  );
  input().focus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(changed.mock.calls).toEqual([["2"]]);
  await expect.poll(() => input().value).toBe("高橋 結衣");
  await userEvent.keyboard("{Tab}{ArrowDown}{Enter}");
  const place = page.getByRole("combobox", { name: "場所" });
  await expect.element(place).toHaveValue("神社");
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
  await expect.element(page.getByRole("option", { name: "店内" })).not.toBeChecked();
});

function Search({ held = false }: { held?: boolean }) {
  const [query, setQuery] = useState("");
  const [value, setValue] = useState("2");
  return (
    <form>
      <FilterableSelect
        filter={false}
        label="担当"
        name="staff"
        onInput={(event) => setQuery(event.currentTarget.value)}
        options={STAFF.filter(({ label }) => query === "" || label.startsWith(query))}
        {...(held ? { value, onValueChange: setValue } : { defaultValue: "2" })}
      />
    </form>
  );
}

test("候補を入れ替えて、選んでいるものがなくなっても、打った文字と値を失わない", async () => {
  for (const held of [false, true]) {
    await mount(<Search held={held} />);
    await userEvent.fill(input(), "高");
    expect([input().value, shown(), sent()]).toEqual(["高", ["高橋 結衣"], "2"]);
    await userEvent.fill(input(), "高い");
    await userEvent.keyboard("{Tab}");
    await expect.poll(() => [input().value, sent()]).toEqual(["田中 健", "2"]);
  }
});

test("親が描き直しても、選んだ値を失わない", async () => {
  function Parent() {
    const [count, setCount] = useState(0);
    return (
      <form>
        <button onClick={() => setCount(1)} type="button">
          描き直す
        </button>
        <FilterableSelect defaultValue="2" label={`担当${count}`} name="staff" options={STAFF} />
      </form>
    );
  }
  await mount(<Parent />);
  await userEvent.fill(input(), "Tom");
  await userEvent.click(page.getByRole("button", { name: "描き直す" }));
  expect([input().value, sent()]).toEqual(["Tom", "3"]);
});

test.each([
  ["親が持つ", { value: "3" }],
  ["部品が持つ", { defaultValue: "3" }],
])("候補が後から届く間は、文字を空にして、値だけを送る(値は%s)", async (_, held) => {
  function Late() {
    const [ready, setReady] = useState(false);
    return (
      <form>
        <button onClick={() => setReady(true)} type="button">
          届く
        </button>
        <FilterableSelect label="担当" name="staff" options={ready ? STAFF : []} {...held} />
      </form>
    );
  }
  await mount(<Late />);
  expect([input().value, sent()]).toEqual(["", "3"]);
  await userEvent.click(page.getByRole("button", { name: "届く" }));
  expect([input().value, sent()]).toEqual(["Tom", "3"]);
});

test.each([
  ["MacIntel", "高橋 結衣を選びました"],
  ["Win32", ""],
])("%s では、選んだことを「%s」と読み上げる", async (platform, text) => {
  vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
  await mount(form);
  await userEvent.fill(input(), "タカ");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  const status = get(HTMLElement, "[role=status]");
  if (text !== "") await expect.poll(() => status.textContent).toBe(text);
  await new Promise((done) => setTimeout(done, 500));
  expect(status.textContent).toBe(text);
});
