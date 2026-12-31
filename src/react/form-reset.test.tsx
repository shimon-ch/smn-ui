import { useState } from "react";
import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Button,
  CheckboxGroup,
  Checkbox,
  FileField,
  ListBox,
  ListBoxOption,
  ToggleButtonGroup,
  ToggleOption,
  TokenField,
} from "../index.ts";
import { get, mount, unmount } from "./testing.tsx";

afterEach(unmount);

const sent = () => [...new FormData(get(HTMLFormElement, "form"))];
const reset = () => userEvent.click(page.getByRole("button", { name: "戻す" }));

test("フォームを戻すと、React が値を持つ部品も初めの値に戻る", async () => {
  await mount(
    <form>
      <ListBox aria-label="色" defaultValue="red" name="color" selection="single">
        <ListBoxOption value="red">赤</ListBoxOption>
        <ListBoxOption value="blue">青</ListBoxOption>
      </ListBox>
      <ToggleButtonGroup aria-label="表示" defaultValue="day" name="view">
        <ToggleOption value="day">日</ToggleOption>
        <ToggleOption value="week">週</ToggleOption>
      </ToggleButtonGroup>
      <CheckboxGroup defaultValue={["a"]} label="連絡" name="by">
        <Checkbox value="a">電話</Checkbox>
        <Checkbox value="b">メール</Checkbox>
      </CheckboxGroup>
      <TokenField defaultValue={["京都"]} label="場所" name="place" />
      <Button type="reset">戻す</Button>
    </form>,
  );
  const first = sent();
  await userEvent.click(page.getByRole("option", { name: "青" }));
  await userEvent.click(page.getByText("週"));
  await userEvent.click(page.getByText("メール"));
  await userEvent.click(page.getByRole("button", { name: "京都を外す" }));
  expect(sent()).toEqual([
    ["color", "blue"],
    ["view", "week"],
    ["by", "a"],
    ["by", "b"],
  ]);
  await reset();
  await expect.poll(sent).toEqual(first);
  expect(first).toEqual([
    ["color", "red"],
    ["view", "day"],
    ["by", "a"],
    ["place", "京都"],
  ]);
  await expect
    .element(page.getByRole("option", { name: "赤" }))
    .toHaveAttribute("aria-selected", "true");
});

test("離れたフォームに結び付けた ListBox も戻る", async () => {
  await mount(
    <>
      <form id="f">
        <Button type="reset">戻す</Button>
      </form>
      <ListBox aria-label="色" defaultValue="red" form="f" name="color" selection="single">
        <ListBoxOption value="red">赤</ListBoxOption>
        <ListBoxOption value="blue">青</ListBoxOption>
      </ListBox>
    </>,
  );
  await userEvent.click(page.getByRole("option", { name: "青" }));
  await reset();
  await expect.poll(sent).toEqual([["color", "red"]]);
});

test("使う側が値を持つ ToggleButtonGroup は、フォームを戻しても、その値を見せる", async () => {
  function View() {
    const [view, setView] = useState("day");
    return (
      <form>
        <ToggleButtonGroup aria-label="表示" name="view" onValueChange={setView} value={view}>
          <ToggleOption value="day">日</ToggleOption>
          <ToggleOption value="week">週</ToggleOption>
        </ToggleButtonGroup>
        <Button type="reset">戻す</Button>
      </form>
    );
  }
  await mount(<View />);
  await userEvent.click(page.getByText("週"));
  await reset();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(sent()).toEqual([["view", "week"]]);
});

test("戻すのをやめたときは、選んだファイルの一覧を残す", async () => {
  await mount(
    <form onReset={(event) => event.preventDefault()}>
      <FileField label="写真" multiple />
      <Button type="reset">戻す</Button>
    </form>,
  );
  const files = new DataTransfer();
  for (const name of ["a.png", "b.png"]) files.items.add(new File(["x"], name));
  const input = get(HTMLInputElement, "input");
  input.files = files.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await expect.element(page.getByText(/b\.png/)).toBeVisible();
  await reset();
  await new Promise((resolve) => setTimeout(resolve, 50));
  await expect.element(page.getByText(/b\.png/)).toBeVisible();
});
