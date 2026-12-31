import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { supportsInterest } from "../aria/interest.ts";
import { Button, IconButton, Popover, PopoverTrigger, Tooltip, TooltipTrigger } from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const openTips = () =>
  [...document.querySelectorAll("smn-tooltip")].filter(isOpen).map((tip) => tip.textContent);

const ui = (
  <>
    <input aria-label="前" />
    <TooltipTrigger>
      <Button>登録する</Button>
      <Tooltip>お客様への連絡は届きません</Tooltip>
    </TooltipTrigger>
    <IconButton label="予約の操作">
      <svg aria-hidden="true" />
    </IconButton>
    <p style={{ marginTop: 200 }}>遠く</p>
  </>
);

beforeEach(async () => {
  await mount(ui);
  await userEvent.hover(page.getByText("遠く"));
});
afterEach(unmount);

describe("Tooltip", () => {
  test("乗ると少し待って開き、離れると閉じる", async () => {
    await userEvent.hover(page.getByRole("button", { name: "登録する" }));
    expect(openTips()).toEqual([]);
    await vi.waitFor(() => expect(openTips()).toEqual(["お客様への連絡は届きません"]));
    await userEvent.hover(page.getByText("遠く"));
    await vi.waitFor(() => expect(openTips()).toEqual([]));
  });

  test("説明の上に移っても閉じない", async () => {
    await userEvent.hover(page.getByRole("button", { name: "登録する" }));
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    await userEvent.hover(get(HTMLElement, "smn-tooltip:popover-open"));
    await wait(400);
    expect(openTips()).toHaveLength(1);
  });

  test("Tab で開き、Esc で閉じ、フォーカスは動かない", async () => {
    get(HTMLInputElement, "input").focus();
    get(HTMLButtonElement, ".smn-button").focus();
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(openTips()).toEqual([]));
    expect(document.activeElement?.textContent).toBe("登録する");
    await wait(400);
    expect(openTips()).toEqual([]);
  });

  test("隣のボタンへ移ると入れ替わる", async () => {
    await userEvent.hover(page.getByRole("button", { name: "登録する" }));
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    await userEvent.hover(page.getByRole("button", { name: "予約の操作" }));
    await vi.waitFor(() => expect(openTips()).toEqual(["予約の操作"]));
  });

  test("ボタンの上に置き、画面に収める", async () => {
    await userEvent.hover(page.getByRole("button", { name: "予約の操作" }));
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    await wait(200);
    const button = get(HTMLButtonElement, ".smn-icon-button").getBoundingClientRect();
    const tip = get(HTMLElement, "smn-tooltip:popover-open").getBoundingClientRect();
    expect(tip.left).toBeGreaterThanOrEqual(0);
    const gap = Math.max(button.top - tip.bottom, tip.top - button.bottom);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(12);
  });

  test("補足は説明として、アイコンの文は名前として伝える", async () => {
    const button = page.getByRole("button", { name: "登録する" });
    await expect.element(button).toHaveAccessibleDescription("お客様への連絡は届きません");
    const icon = page.getByRole("button", { name: "予約の操作" });
    await expect.element(icon).not.toHaveAccessibleDescription();
    expect(await violations(document.body)).toEqual([]);
  });

  test("PopoverTrigger と組み合わせられる", async () => {
    await mount(
      <PopoverTrigger>
        <IconButton label="絞り込み">
          <svg aria-hidden="true" />
        </IconButton>
        <Popover aria-label="絞り込み">
          <p>中身</p>
        </Popover>
      </PopoverTrigger>,
    );
    await userEvent.click(page.getByRole("button", { name: "絞り込み" }));
    expect(isOpen(get(HTMLElement, ".smn-popover"))).toBe(true);
    // 乗せたままでも、開いたものの上に説明を重ねない
    await new Promise((done) => setTimeout(done, 400));
    expect(isOpen(get(HTMLElement, ".smn-tooltip"))).toBe(false);
    await userEvent.keyboard("{Escape}");
    expect(isOpen(get(HTMLElement, ".smn-popover"))).toBe(false);
  });
});

/** ブラウザが interest invokers を持つときは、指の扱いもブラウザに任せる */
describe.skipIf(supportsInterest())("ブラウザにない分を補う", () => {
  const touch = (type: string, target: Element, init: PointerEventInit = {}) =>
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "touch", ...init }),
    );

  test("長押しで開き、その指を離してもボタンは押されない", async () => {
    const pressed = vi.fn<() => void>();
    await mount(
      <IconButton label="予約の操作" onClick={pressed}>
        <svg aria-hidden="true" />
      </IconButton>,
    );
    const button = get(HTMLButtonElement, ".smn-icon-button");
    touch("pointerdown", button);
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    touch("pointerup", button);
    button.click();
    expect(pressed).not.toHaveBeenCalled();
    await wait(300);
    expect(openTips()).toHaveLength(1);

    touch("pointerdown", document.body);
    await vi.waitFor(() => expect(openTips()).toEqual([]));
    button.click();
    expect(pressed).toHaveBeenCalledOnce();
  });

  test("指を動かしたら、長押しとみなさない", async () => {
    const button = get(HTMLButtonElement, ".smn-icon-button");
    touch("pointerdown", button);
    touch("pointermove", button, { clientY: 40 });
    await wait(700);
    expect(openTips()).toEqual([]);
  });

  test("Esc で閉じたら、離れるまで開き直さない", async () => {
    const button = get(HTMLButtonElement, ".smn-button");
    await userEvent.hover(button);
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
    await userEvent.keyboard("{Escape}");
    const over = { bubbles: true, pointerType: "mouse" };
    button.dispatchEvent(new PointerEvent("pointerover", over));
    await wait(400);
    expect(openTips()).toEqual([]);
    document.body.dispatchEvent(new PointerEvent("pointerover", over));
    button.dispatchEvent(new PointerEvent("pointerover", over));
    await vi.waitFor(() => expect(openTips()).toHaveLength(1));
  });

  test("要素が外れたら、監視をやめる", async () => {
    await unmount();
    const button = document.createElement("button");
    button.setAttribute("interestfor", "plain");
    const tip = document.createElement("div");
    tip.id = "plain";
    tip.popover = "manual";
    document.body.append(button, tip);
    button.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
    await wait(400);
    expect(isOpen(tip)).toBe(false);
    button.remove();
    tip.remove();
  });
});
