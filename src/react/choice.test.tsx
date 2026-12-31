import { useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Checkbox, CheckboxGroup, Radio, RadioGroup, Switch } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const slots = (
  <>
    <Radio description="10:00から" value="am">
      午前
    </Radio>
    <Radio value="pm">午後</Radio>
    <Radio disabled value="night">
      夕方
    </Radio>
  </>
);

test("RadioGroup: 矢印キーで選び、フォームに入る", async () => {
  const chosen = vi.fn<(value: string) => void>();
  await mount(
    <form>
      <RadioGroup defaultValue="am" label="時間帯" name="slot" onValueChange={chosen}>
        {slots}
      </RadioGroup>
    </form>,
  );
  get(HTMLInputElement, "input:checked").focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(chosen).toHaveBeenCalledExactlyOnceWith("pm");
  expect(new FormData(get(HTMLFormElement, "form")).get("slot")).toBe("pm");
});

test("RadioGroup: 親が断った選択は、画面にも出ない", async () => {
  await mount(
    <RadioGroup label="時間帯" value="am">
      {slots}
    </RadioGroup>,
  );
  await userEvent.click(page.getByText("午後"));
  expect(get(HTMLInputElement, "input:checked").value).toBe("am");
});

test("RadioGroup: 名前、必須、誤りが伝わる", async () => {
  const host = await mount(
    <RadioGroup error="時間帯を選んでください" label="時間帯" required value={null}>
      {slots}
    </RadioGroup>,
  );
  const group = page.getByRole("radiogroup", { name: "時間帯" });
  await expect.element(group).toHaveAccessibleDescription("時間帯を選んでください");
  await expect.element(group).toHaveAttribute("aria-required", "true");
  await expect
    .element(page.getByRole("radio", { name: "午前" }))
    .toHaveAccessibleDescription("10:00から");
  expect(await violations(host)).toEqual([]);
});

test("Checkbox: 一部だけ選んだ状態を、描画し直しても保つ", async () => {
  function All() {
    const [count, setCount] = useState(0);
    return (
      <Checkbox checked={false} indeterminate onChange={() => setCount(count + 1)} required>
        すべて選ぶ
      </Checkbox>
    );
  }
  const host = await mount(<All />);
  const box = get(HTMLInputElement, "input");
  expect(box.indeterminate).toBe(true);
  await userEvent.click(page.getByText(/すべて選ぶ/));
  expect(box.indeterminate).toBe(true);
  await expect.element(page.getByRole("checkbox", { name: "すべて選ぶ 必須" })).toBeRequired();
  expect(await violations(host)).toEqual([]);
});

test("Checkbox: 誤りの文が、欄の説明になる", async () => {
  const host = await mount(
    <Checkbox description="変更はいつでもできます" error="同意してください" required>
      規約に同意する
    </Checkbox>,
  );
  const box = page.getByRole("checkbox");
  await expect.element(box).toHaveAccessibleDescription("同意してください 変更はいつでもできます");
  await expect.element(box).toHaveAttribute("aria-invalid", "true");
  expect(await violations(host)).toEqual([]);
});

test("Switch: 文を押すと切り替わり、Space でも切り替わる", async () => {
  const host = await mount(<Switch description="前日の18時に届きます">お知らせを送る</Switch>);
  const box = page.getByRole("switch", { name: "お知らせを送る" });
  await userEvent.click(page.getByText("お知らせを送る"));
  await expect.element(box).toBeChecked();
  await userEvent.keyboard(" ");
  await expect.element(box).not.toBeChecked();
  expect(await violations(host)).toEqual([]);
});

const ways = (
  <>
    <Checkbox description="平日の10時から" value="tel">
      電話
    </Checkbox>
    <Checkbox value="mail">メール</Checkbox>
    <Checkbox disabled value="fax">
      FAX
    </Checkbox>
  </>
);
const sentWays = () => new FormData(get(HTMLFormElement, "form")).getAll("by");

test("CheckboxGroup: 名前と必須と誤りが伝わり、1つも選ばないと送れない", async () => {
  const host = await mount(
    <form>
      <CheckboxGroup
        description="いくつでも"
        error="連絡の方法を選んでください"
        label="連絡の方法"
        name="by"
        required
      >
        {ways}
      </CheckboxGroup>
    </form>,
  );
  const group = page.getByRole("group");
  await expect.element(group).toHaveAccessibleName("連絡の方法 必須");
  await expect.element(group).toHaveAccessibleDescription("連絡の方法を選んでください いくつでも");
  await expect.element(page.getByRole("checkbox", { name: "メール" })).toBeInvalid();
  const form = get(HTMLFormElement, "form");
  const first = get(HTMLInputElement, "input");
  expect([form.checkValidity(), first.validationMessage]).toEqual([false, "1つ以上選んでください"]);
  await userEvent.click(page.getByText("メール"));
  expect([form.checkValidity(), sentWays()]).toEqual([true, ["mail"]]);
  await userEvent.click(page.getByText("メール"));
  expect(form.checkValidity()).toBe(false);
  expect(await violations(host)).toEqual([]);
});

test("CheckboxGroup: React が動く前に選んだものも残り、選び直すたびに全体を渡す", async () => {
  const changed = vi.fn<(value: readonly string[]) => void>();
  await mount(
    <form>
      <CheckboxGroup defaultValue={["mail"]} label="連絡" name="by" onValueChange={changed}>
        {ways}
      </CheckboxGroup>
    </form>,
    (host) => host.querySelector("input")?.click(),
  );
  expect(sentWays()).toEqual(["tel", "mail"]);
  await userEvent.click(page.getByText("メール"));
  expect(changed).toHaveBeenLastCalledWith(["tel"]);
  await userEvent.click(page.getByText("メール"));
  expect(changed).toHaveBeenLastCalledWith(["tel", "mail"]);
});

test("CheckboxGroup: 親が値を持て、断った選択は出ない。まとめて選ぶ欄も置ける", async () => {
  const changed = vi.fn<(value: readonly string[]) => void>();
  await mount(
    <form>
      <CheckboxGroup label="連絡" name="by" onValueChange={changed} value={["mail"]}>
        <Checkbox checked={false} indeterminate onChange={() => changed(["tel", "mail"])}>
          すべて
        </Checkbox>
        {ways}
      </CheckboxGroup>
    </form>,
  );
  await userEvent.click(page.getByText("電話"));
  expect(changed).toHaveBeenLastCalledWith(["mail", "tel"]);
  await userEvent.click(page.getByText("メール"));
  expect(changed).toHaveBeenLastCalledWith([]);
  expect(sentWays()).toEqual(["mail"]);
  await userEvent.click(page.getByText("すべて"));
  expect(changed).toHaveBeenLastCalledWith(["tel", "mail"]);
});
