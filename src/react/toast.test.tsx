import { act } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { createToastQueue, ToastRegion } from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

async function setup() {
  const queue = createToastQueue();
  const host = await mount(
    <>
      <button type="button">元の場所</button>
      <ToastRegion queue={queue} />
    </>,
  );
  const region = get(HTMLElement, ".smn-toasts");
  const add = (...toasts: Parameters<typeof queue.add>[0][]) =>
    act(async () => {
      for (const toast of toasts) queue.add(toast);
    });
  return { queue, host, region, add };
}
const status = () => get(HTMLElement, "[role=status]").textContent;
const count = () => document.querySelectorAll("[data-toast]").length;

test("出すと読み上げ、フォーカスは動かさない。閉じると場所ごと消える", async () => {
  const { host, region, add } = await setup();
  expect(isOpen(region)).toBe(false);
  const from = get(HTMLButtonElement, "button");
  from.focus();
  const undo = vi.fn<() => void>();
  await add(
    { message: "保存しました" },
    { message: "消しました", action: { label: "戻す", onClick: undo } },
  );
  await vi.waitFor(() => expect(status()).toBe("保存しました 消しました 操作のボタンがあります"));
  expect(document.activeElement).toBe(from);
  expect(isOpen(region)).toBe(true);
  expect(await violations(host)).toEqual([]);
  await userEvent.click(page.getByRole("button", { name: "戻す" }));
  expect(undo).toHaveBeenCalledOnce();
  await userEvent.click(page.getByRole("button", { name: "閉じる" }));
  await vi.waitFor(() => expect(isOpen(region)).toBe(false));
  expect(count()).toBe(0);
});

test("キーボードで閉じると次の知らせへ、最後は元の場所へ戻る", async () => {
  const { add } = await setup();
  await add({ message: "1つ目" }, { message: "2つ目" });
  const from = get(HTMLButtonElement, "button");
  from.focus();
  await userEvent.keyboard("{Tab}{Enter}");
  await vi.waitFor(() => expect(count()).toBe(1));
  expect(document.activeElement?.closest("[data-toast]")?.textContent).toContain("2つ目");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(count()).toBe(0));
  expect(document.activeElement).toBe(from);
});

test("同じ文を続けて出しても、もう一度読み上げる", async () => {
  const { add } = await setup();
  await add({ message: "保存しました" });
  await vi.waitFor(() => expect(status()).toBe("保存しました"));
  // VoiceOver は、前と同じ文を読まない。読まれない空白で、違う文にする
  await add({ message: "保存しました" });
  await vi.waitFor(() => expect(status()).toBe("保存しました\u00A0"));
  await add({ message: "保存しました" });
  await vi.waitFor(() => expect(status()).toBe("保存しました"));
});
