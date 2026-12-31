import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { FileField, Slider } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

test("Slider: 矢印キーで変わり、見せる値と読み上げる値がそろい、フォームを戻すと戻る", async () => {
  const changed = vi.fn<(value: number) => void>();
  const host = await mount(
    <form>
      <Slider
        defaultValue={30}
        formatValue={(value) => `${value}分`}
        label="撮影の長さ"
        max={120}
        min={10}
        name="minutes"
        onValueChange={changed}
        step={10}
      />
      <button type="reset">戻す</button>
    </form>,
  );
  const slider = page.getByRole("slider", { name: "撮影の長さ" });
  const shown = () => get(HTMLElement, "output").textContent;
  get(HTMLInputElement, "input").focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(changed).toHaveBeenCalledExactlyOnceWith(40);
  await expect.element(slider).toHaveAttribute("aria-valuetext", "40分");
  expect(shown()).toBe("40分");
  await userEvent.click(page.getByText("戻す"));
  await vi.waitFor(() => expect(shown()).toBe("30分"));
  expect(await violations(host)).toEqual([]);
});

test("FileField: 2つ以上選ぶと名前が並び、フォームを戻すと消える", async () => {
  const changed = vi.fn<(files: readonly File[]) => void>();
  const host = await mount(
    <form>
      <FileField description="JPEG か PNG" label="写真" multiple onFilesChange={changed} required />
      <button type="reset">戻す</button>
    </form>,
  );
  const input = get(HTMLInputElement, "input");
  await userEvent.upload(input, [
    new File(["a"], "七五三.png"),
    new File(["b".repeat(2048)], "b.png"),
  ]);
  expect(changed.mock.lastCall?.[0]).toHaveLength(2);
  expect([...document.querySelectorAll("[role=listitem]")].map((e) => e.textContent)).toEqual([
    "七五三.png 1B",
    "b.png 2KB",
  ]);
  expect(await violations(host)).toEqual([]);
  await userEvent.click(page.getByText("戻す"));
  await vi.waitFor(() => expect(document.querySelector("[role=list]")).toBeNull());
});
