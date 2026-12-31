import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, Popover, PopoverTrigger } from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

const pressed = vi.fn<() => void>();

beforeEach(async () => {
  pressed.mockClear();
  await mount(
    <>
      <PopoverTrigger>
        <Button>絞り込む</Button>
        <Popover aria-label="絞り込み">
          <Button onClick={pressed}>適用する</Button>
        </Popover>
      </PopoverTrigger>
      <p style={{ marginTop: 300 }}>外側</p>
    </>,
  );
});
afterEach(unmount);

const popover = () => get(HTMLElement, ".smn-popover");
const trigger = () => page.getByRole("button", { name: "絞り込む" });

test("押すと開き、もう一度押すと閉じる", async () => {
  await userEvent.click(trigger());
  expect(isOpen(popover())).toBe(true);
  await userEvent.click(trigger());
  expect(isOpen(popover())).toBe(false);
});

test("外側を押すと閉じる", async () => {
  await userEvent.click(trigger());
  await userEvent.click(page.getByText("外側"));
  expect(isOpen(popover())).toBe(false);
});

test("Enter で開き、Tab で中へ入り、Esc で閉じて元のボタンへ戻る", async () => {
  get(HTMLButtonElement, ".smn-button").focus();
  await userEvent.keyboard("{Enter}");
  expect(isOpen(popover())).toBe(true);
  // Safari は、設定を変えないと Tab でボタンに止まらない
  const tab = navigator.vendor.startsWith("Apple") ? "{Alt>}{Tab}{/Alt}" : "{Tab}";
  await userEvent.keyboard(tab);
  expect(document.activeElement?.textContent).toBe("適用する");
  await userEvent.keyboard("{Escape}");
  expect(isOpen(popover())).toBe(false);
  expect(document.activeElement?.textContent).toBe("絞り込む");
});

test("中のボタンは、外の開閉に結び付かない", async () => {
  await userEvent.click(trigger());
  await userEvent.click(page.getByRole("button", { name: "適用する" }));
  expect(pressed).toHaveBeenCalledOnce();
  expect(isOpen(popover())).toBe(true);
});

test("ボタンのすぐ下に置く", async () => {
  await userEvent.click(trigger());
  const button = get(HTMLButtonElement, ".smn-button").getBoundingClientRect();
  await vi.waitFor(() => {
    const box = popover().getBoundingClientRect();
    expect(Math.abs(box.top - button.bottom - 4)).toBeLessThan(1.5);
    expect(Math.abs(box.left - button.left)).toBeLessThan(1.5);
  });
});

test("axe の違反がない", async () => {
  await userEvent.click(trigger());
  await vi.waitFor(() => expect(getComputedStyle(popover()).opacity).toBe("1"));
  expect(await violations(document.body)).toEqual([]);
});
