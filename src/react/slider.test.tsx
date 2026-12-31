import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { FileField, RangeSlider, type RangeSliderProps, Slider } from "../index.ts";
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

const budget = (props?: Partial<RangeSliderProps>) => (
  <form style={{ width: 400 }}>
    <RangeSlider
      defaultValue={[20, 60]}
      endName="max"
      formatValue={(value) => `${value}万円`}
      label="予算"
      startName="min"
      step={10}
      {...props}
    />
    <button type="reset">戻す</button>
  </form>
);

const thumbs = (): [HTMLInputElement, HTMLInputElement] => {
  const [start, end] = document.querySelectorAll<HTMLInputElement>("input[type=range]");
  if (!start || !end) throw new Error("つまみが2つない");
  return [start, end];
};
const values = () => thumbs().map((input) => input.valueAsNumber);

/** 線の上の、割合で表した場所を押して、離すまでに通る場所 */
function drag(...path: readonly number[]): void {
  const track = get(HTMLDivElement, ".smn-slider-range");
  const box = track.getBoundingClientRect();
  const fire = (type: string, at: number) =>
    track.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        button: 0,
        clientX: box.left + box.width * at,
        clientY: box.top + box.height / 2,
        pointerId: 1,
      }),
    );
  // 作ったイベントの pointerId は、ブラウザが知らないので捕まえられない
  track.setPointerCapture = () => {};
  path.forEach((at, index) => fire(index === 0 ? "pointerdown" : "pointermove", at));
  track.dispatchEvent(new PointerEvent("lostpointercapture", { pointerId: 1 }));
}

test("RangeSlider: 矢印キーで動かし、相手を追い越さない。フォームを戻すと戻る", async () => {
  const changed = vi.fn<(value: readonly [number, number]) => void>();
  const host = await mount(budget({ onValueChange: changed }));
  await expect.element(page.getByRole("group", { name: "予算" })).toBeVisible();
  expect(await violations(host)).toEqual([]);
  const [start, end] = thumbs();
  start.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(changed).toHaveBeenLastCalledWith([30, 60]);
  await expect.element(start).toHaveAttribute("aria-valuetext", "30万円");
  await userEvent.keyboard("{End}");
  expect(changed).toHaveBeenLastCalledWith([60, 60]);
  end.focus();
  await userEvent.keyboard("{Home}");
  expect(values()).toEqual([60, 60]);
  expect(get(HTMLElement, "output").textContent).toBe("60万円から60万円");
  await userEvent.click(page.getByText("戻す"));
  await vi.waitFor(() => expect(values()).toEqual([20, 60]));
});

test("RangeSlider: 線を押すと近い方が動く", async () => {
  await mount(budget());
  const click = (at: number) => {
    const track = get(HTMLDivElement, ".smn-slider-range");
    return userEvent.click(track, {
      position: { x: track.clientWidth * at, y: track.clientHeight / 2 },
    });
  };
  await click(0.9);
  await expect.poll(values).toEqual([20, 90]);
  expect(document.activeElement).toBe(thumbs()[1]);
  await click(0);
  await expect.poll(values).toEqual([0, 90]);
  expect(document.activeElement).toBe(thumbs()[0]);
  drag(0.92, 0.62);
  await expect.poll(values).toEqual([0, 60]);
});

test("RangeSlider: つまみの端をつかんでも、つかんだだけでは値が変わらない", async () => {
  await mount(budget({ step: 1 }));
  drag(0.62, 0.62);
  await expect.element(thumbs()[1]).toHaveFocus();
  expect(values()).toEqual([20, 60]);
  drag(0.62, 0.72);
  await expect.poll(values).toEqual([20, 70]);
});

test("RangeSlider: 重なったつまみは、動かした向きで選ぶ", async () => {
  await mount(budget({ defaultValue: [100, 100] }));
  drag(1, 0.99, 0.5);
  await expect.poll(values).toEqual([50, 100]);
  drag(0.5, 0.8);
  await expect.poll(values).toEqual([80, 100]);
});

test("RangeSlider: 右から左に書く向きでは、右が小さい", async () => {
  await mount(<div dir="rtl">{budget()}</div>);
  drag(0.98);
  await expect.poll(values).toEqual([0, 60]);
});

test("RangeSlider: 値を受け取らなければ、つまみも動かない", async () => {
  await mount(budget({ value: [20, 60], onValueChange: () => {} }));
  drag(0.9);
  await expect.poll(values).toEqual([20, 60]);
  thumbs()[0].focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(values).toEqual([20, 60]);
});
