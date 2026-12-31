import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, Link, Popover, PopoverClose, PopoverTrigger, PreviewTrigger } from "../index.ts";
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

test("PopoverClose を押すと閉じ、開いたボタンへ戻る", async () => {
  await mount(
    <PopoverTrigger>
      <Button>絞り込む</Button>
      <Popover aria-label="絞り込み">
        <PopoverClose>閉じる</PopoverClose>
      </Popover>
    </PopoverTrigger>,
  );
  await userEvent.keyboard("{Tab}{Enter}{Tab}{Enter}");
  expect(isOpen(popover())).toBe(false);
  await expect.element(trigger()).toHaveFocus();
});

describe("PreviewTrigger", () => {
  const link = () => page.getByRole("link", { name: "渋谷店" });
  beforeEach(async () => {
    await mount(
      <>
        <p>遠く</p>
        <PreviewTrigger>
          <Link href="#shibuya">渋谷店</Link>
          <Popover aria-label="渋谷店の紹介">
            <Button onClick={pressed}>予約する</Button>
          </Popover>
        </PreviewTrigger>
        <Button>次</Button>
      </>,
    );
    await userEvent.hover(page.getByText("遠く"));
  });

  test("乗ると開き、中の操作も押せる。離れると閉じる", async () => {
    await userEvent.hover(link());
    await vi.waitFor(() => expect(isOpen(popover())).toBe(true));
    await userEvent.click(page.getByRole("button", { name: "予約する" }));
    expect(pressed).toHaveBeenCalledOnce();
    expect(isOpen(popover())).toBe(true);
    get(HTMLElement, ":focus").blur();
    await userEvent.hover(page.getByText("遠く"));
    await vi.waitFor(() => expect(isOpen(popover())).toBe(false));
  });

  test("Tab で移ると開き、続けて中へ入れる。Esc でリンクへ戻る", async () => {
    const host = get(HTMLElement, "main");
    await userEvent.keyboard("{Tab}");
    await vi.waitFor(() => expect(isOpen(popover())).toBe(true));
    await expect.element(link()).toHaveAttribute("aria-details", popover().id);
    expect(await violations(host)).toEqual([]);
    await userEvent.keyboard("{Tab}");
    await expect.element(page.getByRole("button", { name: "予約する" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(isOpen(popover())).toBe(false));
    await expect.element(link()).toHaveFocus();
  });
});
