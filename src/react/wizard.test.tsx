import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Autocomplete,
  ListBox,
  ListBoxOption,
  TextField,
  Virtualizer,
  Wizard,
  WizardNext,
  WizardPanel,
  WizardPrevious,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const press = (keys: string) => userEvent.keyboard(keys);

const STEPS = [
  { value: "date", label: "日にち" },
  { value: "guest", label: "お客様" },
  { value: "check", label: "確認" },
];

test("Wizard: Enter で進み、誤りがあれば止まり、済んだ段階へ戻れる", async () => {
  const [changed, sent] = [vi.fn<(value: string) => void>(), vi.fn<() => void>()];
  const host = await mount(
    <Wizard aria-label="予約" onValueChange={changed} steps={STEPS}>
      <WizardPanel value="date">
        <TextField label="日" required />
        <WizardPrevious />
        <WizardNext />
      </WizardPanel>
      <WizardPanel
        onSubmit={(event) => {
          if (new FormData(event.currentTarget).get("name") === "x") event.preventDefault();
        }}
        value="guest"
      >
        <TextField label="お名前" name="name" />
        <WizardPrevious />
        <WizardNext />
      </WizardPanel>
      <WizardPanel
        onSubmit={(event) => {
          event.preventDefault();
          sent();
        }}
        value="check"
      >
        <WizardNext>予約する</WizardNext>
      </WizardPanel>
    </Wizard>,
  );
  const panel = (name: string) => page.getByRole("form", { name });
  expect(await violations(host)).toEqual([]);
  await expect.element(panel("3段階中1、日にち")).toBeVisible();
  await expect.element(page.getByRole("button", { name: "戻る" })).not.toBeInTheDocument();
  await userEvent.click(page.getByRole("button", { name: "次へ" }));
  expect(changed).not.toHaveBeenCalled();
  await expect.element(page.getByRole("textbox", { name: "日 必須" })).toHaveFocus();

  await press("5日{Enter}");
  await expect.element(panel("3段階中2、お客様")).toHaveFocus();
  await userEvent.fill(page.getByRole("textbox", { name: "お名前" }), "x");
  await press("{Enter}");
  expect(changed.mock.calls.flat()).toEqual(["guest"]);
  await userEvent.click(page.getByRole("button", { name: /^日にち.*完了/ }));
  await expect.element(page.getByRole("textbox", { name: "日 必須" })).toHaveValue("5日");
  await press("{Tab}{Enter}");
  await userEvent.fill(page.getByRole("textbox", { name: "お名前" }), "高橋");
  await press("{Enter}");
  await userEvent.click(page.getByRole("button", { name: "予約する" }));
  expect(sent).toHaveBeenCalledOnce();
  expect(changed.mock.calls.flat()).toEqual(["guest", "date", "guest", "check"]);
  expect(await violations(host)).toEqual([]);
});

test("Autocomplete: 打つと絞り込み、最初の候補を Enter で選ぶ。欄の文字は残る", async () => {
  const chosen = vi.fn<(value: string) => void>();
  const host = await mount(
    <Autocomplete
      label="操作を探す"
      onSelect={chosen}
      options={[
        { value: "new", label: "予約を足す", reading: "よやくをたす" },
        { value: "print", label: "印刷する", description: "今日の分だけ", reading: "いんさつする" },
        { value: "delete", label: "予約を消す", reading: "よやくをけす", disabled: true },
      ]}
    />,
  );
  const input = page.getByRole("combobox", { name: "操作を探す" });
  const shown = () =>
    page
      .getByRole("option")
      .elements()
      .map((option) => option.id.at(-1));
  const active = () => input.element().getAttribute("aria-activedescendant")?.at(-1);
  await expect.element(input).toHaveAttribute("aria-expanded", "true");
  expect(shown()).toEqual(["0", "1", "2"]);
  await userEvent.click(input);
  expect(active()).toBeUndefined();
  await press("{ArrowDown}{ArrowDown}");
  expect(active()).toBe("1");
  await press("{Enter}");
  await userEvent.fill(input, "よやく");
  expect(shown()).toEqual(["0", "2"]);
  expect(active()).toBe("0");
  await press("{Enter}{ArrowDown}{Enter}");
  expect(chosen.mock.calls.flat()).toEqual(["print", "new"]);
  await expect.element(input).toHaveValue("よやく");
  await expect.element(input).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(page.getByRole("option", { name: "予約を足す" }));
  expect(chosen).toHaveBeenCalledTimes(3);
  expect(await violations(host)).toEqual([]);
  // 使えない候補には、はじめから印を付けない
  await userEvent.fill(input, "消す");
  expect(shown()).toEqual(["2"]);
  expect(active()).toBeUndefined();
  await userEvent.fill(input, "zzz");
  await expect.element(page.getByText("見つかりません").first()).toBeVisible();
});

test("Autocomplete: 一覧がはみ出しても、Tab で止まるのは欄だけ", async () => {
  const options = Array.from({ length: 40 }, (_, index) => `${index + 1}番`);
  await mount(
    <>
      <Autocomplete
        label="番号"
        onSelect={() => {}}
        options={options.map((label) => ({ value: label, label }))}
      />
      <button type="button">次</button>
    </>,
  );
  await press("{Tab}{Tab}");
  expect(document.activeElement?.textContent).toBe("次");
});

test("Virtualizer: 見えない項目を描かず、端まで移れて、文字でも見つかる", async () => {
  const rows = Array.from({ length: 1000 }, (_, index) => `${index + 1}番`);
  await mount(
    <ListBox aria-label="番号" selection="single">
      <Virtualizer itemSize={40}>
        {rows.map((row) => (
          <ListBoxOption key={row} value={row}>
            {row}
          </ListBoxOption>
        ))}
      </Virtualizer>
    </ListBox>,
  );
  const drawn = (text: string) =>
    page
      .getByRole("option", { name: text, exact: true })
      .element()
      .firstElementChild?.checkVisibility({ contentVisibilityAuto: true });
  await expect.poll(() => drawn("1番")).toBe(true);
  expect(drawn("900番")).toBe(false);
  await press("{Tab}{End}");
  expect(document.activeElement?.textContent).toBe("1000番");
  await expect.poll(() => drawn("1000番")).toBe(true);
  const [box, last] = [get(HTMLElement, "smn-listbox"), document.activeElement].map((part) =>
    part?.getBoundingClientRect(),
  );
  expect(last?.bottom).toBeLessThanOrEqual((box?.bottom ?? 0) + 1);
  await press("56");
  expect(document.activeElement?.textContent).toBe("56番");
});
