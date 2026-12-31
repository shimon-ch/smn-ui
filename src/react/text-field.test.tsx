import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { TextArea, TextField, ToggleButton } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

test("ラベルと文が結び付き、触る前の必須欄を誤りとして伝えない", async () => {
  const host = await mount(
    <>
      <TextField description="ひらがなで" label="ふりがな" required />
      <TextArea error="200文字までにしてください" label="連絡したいこと" />
    </>,
  );
  const field = page.getByRole("textbox", { name: "ふりがな 必須" });
  await expect.element(field).toHaveAccessibleDescription("ひらがなで");
  await expect.element(field).toHaveAttribute("aria-invalid", "false");
  const area = page.getByRole("textbox", { name: "連絡したいこと" });
  await expect.element(area).toHaveAccessibleDescription("200文字までにしてください");
  expect(await violations(host)).toEqual([]);
});

test("ToggleButton: 押すたびに状態が変わり、文は変わらない", async () => {
  const host = await mount(<ToggleButton>太字</ToggleButton>);
  const button = get(HTMLButtonElement, "button");
  expect(button.getAttribute("aria-pressed")).toBe("false");
  await userEvent.click(page.getByRole("button", { name: "太字" }));
  expect(button.getAttribute("aria-pressed")).toBe("true");
  expect(await violations(host)).toEqual([]);
});
