import { useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorWheel,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const press = (keys: string) => userEvent.keyboard(keys);
const sent = () => {
  const color = new FormData(get(HTMLFormElement, "form")).get("color");
  return typeof color === "string" ? color : null;
};

test("ColorPicker: 中の部品が1つの色を動かし、灰色にしても色相を覚えている", async () => {
  const changed = vi.fn<(value: string) => void>();
  const host = await mount(
    <form>
      <ColorPicker aria-label="背景" defaultValue="#1f62d0" name="color" onValueChange={changed}>
        <ColorArea />
        <ColorSlider channel="hue" />
        <ColorField />
        <ColorSwatch />
      </ColorPicker>
    </form>,
  );
  expect(sent()).toBe("#1f62d0");
  const across = page.getByRole("slider", { name: "鮮やかさ" });
  await userEvent.fill(across, "0");
  expect(sent()).toBe("#d0d0d0");
  await expect.element(page.getByRole("img")).toHaveAccessibleName("明るい灰色");
  await userEvent.fill(across, "100");
  await expect.element(page.getByRole("textbox")).toHaveValue(sent());
  await expect.element(page.getByRole("img")).toHaveAccessibleName("青");
  await userEvent.fill(page.getByRole("slider", { name: "色相" }), "0");
  await expect
    .element(page.getByRole("slider", { name: "色相" }))
    .toHaveAttribute("aria-valuetext", "0度、赤");
  expect(changed.mock.lastCall?.[0]).toBe(sent());
  expect(await violations(host)).toEqual([]);
});

test("ColorArea: 左右で鮮やかさ、上下で明るさが動き、押した場所の色になる", async () => {
  await mount(
    <form>
      <ColorPicker aria-label="背景" defaultValue="#800000" name="color">
        <ColorArea />
      </ColorPicker>
    </form>,
  );
  const value = (index: number) => document.querySelectorAll("input")[index]?.valueAsNumber;
  await press("{Tab}{ArrowLeft}{ArrowDown}");
  expect([value(0), value(1)]).toEqual([99, 49]);
  expect(document.activeElement?.ariaLabel).toBe("明るさ");
  await press("{Shift>}{ArrowUp}{ArrowRight}{/Shift}");
  expect([value(0), value(1)]).toEqual([100, 59]);
  const area = get(HTMLElement, ".smn-color-area");
  const { width, height } = area.getBoundingClientRect();
  await userEvent.click(area, { position: { x: width / 2, y: height / 4 } });
  expect([value(0), value(1)]).toEqual([50, 75]);
  expect(sent()).toBe("#bf6060");
});

test("ColorWheel: 輪の右を押すと90度。内側を押しても動かない", async () => {
  await mount(
    <form>
      <ColorPicker aria-label="背景" defaultValue="#ff0000" name="color">
        <ColorWheel />
      </ColorPicker>
    </form>,
  );
  const wheel = get(HTMLElement, ".smn-color-wheel");
  const { width } = wheel.getBoundingClientRect();
  const thumb = () => {
    const [box, own] = [wheel, get(HTMLElement, ".smn-color-thumb")].map((part) =>
      part.getBoundingClientRect(),
    );
    return box && own
      ? [(own.x + own.width / 2 - box.x) / width, (own.y + own.height / 2 - box.y) / width]
      : [];
  };
  expect(thumb()[0]).toBeCloseTo(0.5);
  expect(thumb()[1]).toBeCloseTo(0.075);
  await userEvent.click(wheel, { position: { x: width * 0.93, y: width / 2 } });
  expect(sent()).toBe("#80ff00");
  expect(thumb()[0]).toBeCloseTo(0.925);
  await userEvent.click(wheel, { position: { x: width * 0.3, y: width / 2 } });
  expect(sent()).toBe("#80ff00");
  expect(document.activeElement?.ariaLabel).toBe("色相");
});

function Fixed() {
  const [value, setValue] = useState("#ff0000");
  return (
    <ColorPicker
      aria-label="背景"
      onValueChange={(next) => next.startsWith("#ff") && setValue(next)}
      value={value}
    >
      <ColorSlider channel="brightness" />
      <ColorField />
    </ColorPicker>
  );
}

test("ColorPicker: 受け取らなかった色は、表示も戻る", async () => {
  await mount(<Fixed />);
  const slider = page.getByRole("slider", { name: "明るさ" });
  await userEvent.fill(slider, "50");
  await expect.element(slider).toHaveValue("100");
  await userEvent.fill(page.getByRole("textbox"), "#ff8800");
  await press("{Tab}");
  await expect.element(page.getByRole("textbox")).toHaveValue("#ff8800");
});

test("ColorField: 全角や短い書き方を直す。読めなければ、文字を残して理由を伝える", async () => {
  const changed = vi.fn<(value: string) => void>();
  const host = await mount(<ColorField label="文字の色" onValueChange={changed} />);
  const field = page.getByRole("textbox", { name: "文字の色" });
  await userEvent.fill(field, "ＡＢＣ");
  await press("{Tab}");
  await expect.element(field).toHaveValue("#aabbcc");
  expect(changed.mock.calls).toEqual([["#aabbcc"]]);
  await userEvent.fill(field, "あお");
  await expect.element(field).toHaveAttribute("aria-invalid", "false");
  await press("{Tab}");
  await expect.element(field).toHaveValue("あお");
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect.element(field).toHaveAccessibleDescription(/6桁/);
  expect(changed).toHaveBeenCalledOnce();
  expect(await violations(host)).toEqual([]);
});

test("ColorSwatchPicker: 名前を渡さなくても、色の名前で選べる", async () => {
  const host = await mount(
    <form>
      <ColorSwatchPicker
        aria-label="印の色"
        defaultValue="#1f62d0"
        name="color"
        options={[{ value: "#c62828" }, { value: "#1f62d0", label: "あおば青" }]}
      />
    </form>,
  );
  await expect.element(page.getByRole("radio", { name: "あおば青" })).toBeChecked();
  await userEvent.click(page.getByRole("radio", { name: "赤" }));
  expect(sent()).toBe("#c62828");
  expect(await violations(host)).toEqual([]);
});

test("ColorPicker: フォームを戻すと戻り、色の名前と単位は差し替えられる", async () => {
  await mount(
    <form>
      <ColorPicker
        aria-label="Background"
        defaultValue="#ff0000"
        describe={({ hue }) => (hue === 0 ? "red" : "other")}
        name="color"
      >
        <ColorSlider channel="hue" formatValue={(value) => `${value} degrees`} label="Hue" />
        <ColorField label="Hex" />
        <ColorSwatchPicker aria-label="Presets" options={[{ value: "#00ff00" }]} />
      </ColorPicker>
      <ColorField label="Text" name="text" />
      <button type="reset">Reset</button>
    </form>,
  );
  const hue = page.getByRole("slider", { name: "Hue" });
  await expect.element(hue).toHaveAttribute("aria-valuetext", "0 degrees、red");
  await userEvent.click(page.getByRole("radio", { name: "other" }));
  expect(sent()).toBe("#00ff00");
  await userEvent.fill(page.getByRole("textbox", { name: "Text" }), "#123456");
  await userEvent.click(page.getByText("Reset"));
  await expect.poll(sent).toBe("#ff0000");
  await expect.element(page.getByRole("textbox", { name: "Hex" })).toHaveValue("#ff0000");
  await expect.element(page.getByRole("textbox", { name: "Text" })).toHaveValue("");
});

test("ColorArea、ColorWheel: フォーカスの輪は、下の色や主の色によらず見える白と黒", async () => {
  await mount(
    <ColorPicker aria-label="色" defaultValue="#1f62d0">
      <ColorArea />
      <ColorWheel />
    </ColorPicker>,
  );
  for (const [selector, name] of [
    [".smn-color-area", "鮮やかさ"],
    [".smn-color-wheel", "色相"],
  ] as const) {
    const thumb = get(HTMLElement, `${selector} > .smn-color-thumb`);
    const before = getComputedStyle(thumb).boxShadow;
    const input = get(HTMLInputElement, `${selector} > input[aria-label=${name}]`);
    while (document.activeElement !== input) await press("{Tab}");
    const { outlineColor, outlineWidth, boxShadow } = getComputedStyle(thumb);
    expect([outlineColor, outlineWidth]).toEqual(["rgb(0, 0, 0)", "3px"]);
    expect(boxShadow).not.toBe(before);
    expect(boxShadow).toContain("rgb(255, 255, 255)");
  }
});
