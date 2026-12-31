import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Select } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const options = (
  <>
    <option value="">選んでください</option>
    <option value="753">七五三</option>
    <option value="id">証明写真</option>
  </>
);

test("ラベル、補助の文、誤りの文が結び付く", async () => {
  const host = await mount(
    <Select
      description="当日に変えられます"
      error="撮影の種類を選んでください"
      label="撮影の種類"
      required
    >
      {options}
    </Select>,
  );
  const select = page.getByRole("combobox", { name: "撮影の種類 必須" });
  await expect
    .element(select)
    .toHaveAccessibleDescription("撮影の種類を選んでください 当日に変えられます");
  await expect.element(select).toHaveAttribute("aria-invalid", "true");
  await expect.element(select).toBeRequired();
  expect(await violations(host)).toEqual([]);
});

test("選んだ値がフォームに入る", async () => {
  await mount(
    <form>
      <Select label="撮影の種類" name="kind">
        {options}
      </Select>
    </form>,
  );
  await userEvent.selectOptions(page.getByRole("combobox"), "753");
  expect(new FormData(get(HTMLFormElement, "form")).get("kind")).toBe("753");
});

test("文字と欄の大きさが下限を割らない", async () => {
  const host = await mount(<Select label="撮影の種類">{options}</Select>);
  host.style.setProperty("--smn-font-size", "10px");
  host.style.setProperty("--smn-control-height", "10px");
  const select = get(HTMLSelectElement, "select");
  expect(getComputedStyle(select).fontSize).toBe("16px");
  expect(select.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
});
