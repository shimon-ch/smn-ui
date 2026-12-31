import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, DialogTrigger, Sheet, type SheetProps } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const dialog = () => get(HTMLDialogElement, "dialog");
const panelElement = () => get(HTMLDivElement, ".smn-sheet-panel");
const panel = () => panelElement().getBoundingClientRect();
const settled = () =>
  vi.waitFor(() => expect(document.getAnimations().map((a) => a.playState)).toEqual([]));

const filters = (props?: Partial<SheetProps>) => (
  <DialogTrigger>
    <Button>絞り込む</Button>
    <Sheet title="絞り込み" {...props}>
      <p>駅からの距離</p>
    </Sheet>
  </DialogTrigger>
);

/** 指で触れてから、面が見えなくなるところまで送る */
function swipe(): void {
  panelElement().dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  dialog().scrollTo({ top: -innerHeight, behavior: "instant" });
}

async function open(): Promise<void> {
  await userEvent.click(page.getByRole("button", { name: "絞り込む" }));
  await expect.element(page.getByRole("dialog", { name: "絞り込み" })).toBeVisible();
  await settled();
}

test("Sheet: 下の端に出て、Esc でも、閉じるボタンでも閉じる", async () => {
  await mount(filters());
  await open();
  expect(Math.round(panel().bottom)).toBe(innerHeight);
  expect(await violations(dialog())).toEqual([]);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(dialog().open).toBe(false));
  expect(document.activeElement?.textContent).toBe("絞り込む");
  await open();
  await userEvent.click(page.getByRole("button", { name: "閉じる" }));
  await vi.waitFor(() => expect(dialog().open).toBe(false));
});

test("Sheet: 画面の外まで払うと閉じ、次に開くと元の場所に出る", async () => {
  const closed = vi.fn<() => void>();
  await mount(filters({ onClose: closed }));
  await open();
  swipe();
  await vi.waitFor(() => expect(dialog().open).toBe(false));
  expect(closed).toHaveBeenCalledOnce();
  await open();
  expect(Math.round(panel().bottom)).toBe(innerHeight);
});

test("Sheet: 外を押すと閉じる。cancel を断れば、払っても押しても閉じない", async () => {
  const canceled = vi.fn<(event: { preventDefault: () => void }) => void>();
  await mount(filters({ onCancel: canceled }));
  await open();
  await userEvent.click(page.getByText("駅からの距離"));
  // 文を選びながら外で離すと、click は外側に届く
  await userEvent.dragAndDrop(page.getByText("駅からの距離"), dialog(), {
    targetPosition: { x: 5, y: 5 },
  });
  expect(dialog().open).toBe(true);
  await userEvent.click(dialog(), { position: { x: 5, y: 5 } });
  await vi.waitFor(() => expect(dialog().open).toBe(false));
  await open();
  canceled.mockImplementation((event) => event.preventDefault());
  await userEvent.click(dialog(), { position: { x: 5, y: 5 } });
  swipe();
  await vi.waitFor(() => expect(canceled).toHaveBeenCalledTimes(3));
  expect(dialog().open).toBe(true);
  expect(Math.round(panel().bottom)).toBe(innerHeight);
});

test("Sheet: 横から出すときは、書く向きに合わせる", async () => {
  await mount(filters({ placement: "end" }));
  await open();
  expect(Math.round(panel().right)).toBe(document.documentElement.clientWidth);
  document.documentElement.dir = "rtl";
  await vi.waitFor(() => expect(Math.round(panel().left)).toBe(0));
  document.documentElement.removeAttribute("dir");
});

test("Sheet: 触れていないのに送られたら、元の場所に戻す", async () => {
  await mount(filters());
  await open();
  dialog().scrollTo({ top: -innerHeight, behavior: "instant" });
  await vi.waitFor(() => expect(Math.round(panel().bottom)).toBe(innerHeight));
  expect(dialog().open).toBe(true);
});
