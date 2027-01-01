import { StrictMode, useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { ColumnHeader, SortHeader, Table } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const press = (keys: string) => userEvent.keyboard(keys);
const resizer = (name: string) => page.getByRole("button", { name: `${name} 列の幅を変える` });
const widths = () =>
  [...document.querySelectorAll("thead th")].map((cell) => cell.getBoundingClientRect().width);
const tableWidth = () => get(HTMLTableElement, "table").getBoundingClientRect().width;

const body = (
  <tbody>
    <tr>
      <th scope="row">高橋 結衣</th>
      <td>七五三</td>
      <td>33,000円</td>
    </tr>
  </tbody>
);

function Bookings({
  onResize,
  saved,
  rtl = false,
}: {
  onResize?: (widths: readonly number[]) => void;
  saved?: readonly number[];
  rtl?: boolean;
}) {
  return (
    <div dir={rtl ? "rtl" : undefined} style={{ width: 600 }}>
      <Table
        caption="予約"
        {...(saved && { columnWidths: saved })}
        {...(onResize && { onColumnResize: onResize })}
      >
        <thead>
          <tr>
            <ColumnHeader maxWidth={400} minWidth={100} resizable>
              お客様
            </ColumnHeader>
            <ColumnHeader resizable>撮影</ColumnHeader>
            <SortHeader onSort={() => {}} resizable>
              料金
            </SortHeader>
          </tr>
        </thead>
        {body}
      </Table>
    </div>
  );
}

/** 引いた長さ(px)だけ、つまみを横に動かす */
const pull = (name: string, x: number) =>
  userEvent.dragAndDrop(resizer(name), resizer(name), {
    sourcePosition: { x: 12, y: 10 },
    targetPosition: { x: 12 + x, y: 10 },
    force: true,
  });

test("ColumnHeader: つまみを引くと、その列だけが変わる。離したときに、すべての列の幅を渡す", async () => {
  const onResize = vi.fn<(widths: readonly number[]) => void>();
  const host = await mount(
    <StrictMode>
      <Bookings onResize={onResize} />
    </StrictMode>,
  );
  const before = widths();
  await pull("撮影", 60);
  const after = widths();
  expect(after[0]).toBeCloseTo(before[0] ?? 0, 0);
  expect((after[1] ?? 0) - (before[1] ?? 0)).toBeCloseTo(60, -0.5);
  expect(after[2]).toBeCloseTo(before[2] ?? 0, 0);
  expect(onResize).toHaveBeenCalledOnce();
  expect(onResize.mock.calls[0]?.[0]).toHaveLength(3);
  expect(onResize.mock.calls[0]?.[0][1]).toBeCloseTo(after[1] ?? 0, 0);
  // 引いた後に、欄は開かない
  expect(document.querySelector(":popover-open")).toBeNull();
  expect(await violations(host)).toEqual([]);
});

test("ColumnHeader: 押すと欄が開き、キーボードだけで変えられる。下限で止まる", async () => {
  const onResize = vi.fn<(widths: readonly number[]) => void>();
  const host = await mount(<Bookings onResize={onResize} />);
  const before = widths();
  await press("{Tab}{Enter}");
  const range = page.getByRole("slider", { name: "列の幅" });
  await expect.element(range).toHaveFocus();
  expect(range.element().getAttribute("aria-valuetext")).toMatch(/^\d+ピクセル$/);
  // 開いただけでは変わらない
  expect(widths()).toEqual(before);
  expect(onResize).not.toHaveBeenCalled();
  await press("{ArrowRight}{ArrowRight}");
  expect(widths()[0]).toBeGreaterThan((before[0] ?? 0) + 8);
  expect(await violations(host)).toEqual([]);
  await press("{Home}");
  expect(widths()[0]).toBeCloseTo(100, 0);
  await expect.element(range).toHaveAttribute("aria-valuetext", "100ピクセル");
  await press("{Escape}");
  await expect.element(resizer("お客様")).toHaveFocus();
  expect(onResize.mock.lastCall?.[0][0]).toBeCloseTo(100, 0);
  expect(tableWidth()).toBeCloseTo(
    widths().reduce((sum, width) => sum + width, 0),
    0,
  );
});

test("ColumnHeader: 欄で変えている間、開いた欄は動かない", async () => {
  await mount(<Bookings />);
  await userEvent.click(resizer("撮影"));
  const range = page.getByRole("slider", { name: "列の幅" });
  await expect.element(range).toHaveFocus();
  const popover = get(HTMLElement, ":popover-open");
  const place = () => {
    const { left, top } = popover.getBoundingClientRect();
    return [Math.round(left), Math.round(top)];
  };
  await vi.waitFor(() => expect(popover.getAnimations()).toEqual([]));
  const opened = place();
  await press("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
  expect(place()).toEqual(opened);
  // 閉じて元の幅に戻し、開く動きの途中で変えても、同じ場所に留まる
  await press("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{Escape}");
  await vi.waitFor(() => expect(popover.matches(":popover-open")).toBe(false));
  await userEvent.click(resizer("撮影"));
  await expect.element(range).toHaveFocus();
  await press("{ArrowRight}");
  for (const [index, at] of place().entries()) {
    expect(Math.abs(at - (opened[index] ?? 0))).toBeLessThan(8);
  }
});

test("ColumnHeader: 引いている途中の Esc で、始める前の表に戻る", async () => {
  const onResize = vi.fn<(widths: readonly number[]) => void>();
  await mount(<Bookings onResize={onResize} />);
  const before = widths();
  const button = get(HTMLButtonElement, "[data-resize]");
  button.setPointerCapture = () => {};
  const fire = (type: string, clientX: number) =>
    button.dispatchEvent(
      new PointerEvent(type, { bubbles: true, button: 0, clientX, clientY: 5, pointerId: 7 }),
    );
  fire("pointerdown", 100);
  fire("pointermove", 180);
  expect(widths()[0]).toBeGreaterThan((before[0] ?? 0) + 50);
  await press("{Escape}");
  expect(widths()).toEqual(before);
  expect(get(HTMLTableElement, "table").style.width).toBe("");
  fire("pointerup", 180);
  expect(onResize).not.toHaveBeenCalled();
});

test("ColumnHeader: 右から左に書く向きでは、左へ引くと広がる", async () => {
  await mount(<Bookings rtl />);
  const before = widths();
  await pull("お客様", -50);
  expect((widths()[0] ?? 0) - (before[0] ?? 0)).toBeCloseTo(50, -0.5);
});

test("Table: 覚えておいた列の幅で、サーバーから描く。続けて変えられる", async () => {
  function Saved() {
    const [saved, setSaved] = useState<readonly number[]>([200, 120, 90]);
    return <Bookings onResize={setSaved} saved={saved} />;
  }
  let early: number[] = [];
  await mount(<Saved />, () => {
    early = widths();
  });
  expect(early.map(Math.round)).toEqual([200, 120, 90]);
  expect(Math.round(tableWidth())).toBe(410);
  await pull("撮影", 30);
  expect(Math.abs((widths()[1] ?? 0) - 150)).toBeLessThan(2);
  expect(widths()[0]).toBeCloseTo(200, 0);
});

test("ColumnHeader、SortHeader: 列の名前に、つまみの名前が混ざらない", async () => {
  await mount(<Bookings />);
  await expect
    .element(page.getByRole("columnheader", { name: "お客様", exact: true }))
    .toBeVisible();
  await expect.element(page.getByRole("columnheader", { name: "料金", exact: true })).toBeVisible();
  await userEvent.click(page.getByRole("button", { name: "料金", exact: true }));
  // つまみがあっても、表の外へは出ない
  const scroll = get(HTMLElement, ".smn-table-scroll");
  expect(scroll.scrollWidth).toBe(scroll.clientWidth);
});
