import { useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { NumberField } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const input = () => get(HTMLInputElement, "input");
const changed = vi.fn<(value: number | null) => void>();

function People({ start = 2 }: { start?: number | null }) {
  const [value, setValue] = useState(start);
  return (
    <NumberField
      label="人数"
      max={12}
      min={1}
      name="people"
      onValueChange={(next) => {
        changed(next);
        setValue(next);
      }}
      required
      value={value}
    />
  );
}

test("全角で打っても数として届き、欄を出ると半角にそろう", async () => {
  changed.mockClear();
  await mount(<People start={null} />);
  await userEvent.fill(input(), "１０");
  expect(changed).toHaveBeenLastCalledWith(10);
  expect(input().value).toBe("１０");
  await userEvent.keyboard("{Tab}");
  expect(input().value).toBe("10");
});

test("欄の中で Enter を押して送っても、半角で届く", async () => {
  const sent = vi.fn<(value: FormDataEntryValue | null) => void>();
  await mount(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        sent(new FormData(event.currentTarget).get("people"));
      }}
    >
      <NumberField label="人数" name="people" />
      <button type="submit">送る</button>
    </form>,
  );
  input().focus();
  await userEvent.keyboard("１０{Enter}");
  expect(sent).toHaveBeenCalledExactlyOnceWith("10");
});

test("数と読めない文は、消さずに残す", async () => {
  changed.mockClear();
  await mount(<People />);
  await userEvent.fill(input(), "たくさん");
  await userEvent.keyboard("{Tab}");
  expect(changed).toHaveBeenLastCalledWith(null);
  expect(input().value).toBe("たくさん");
});

test("小数を打っている途中で、書き換えない", async () => {
  await mount(<People />);
  await userEvent.fill(input(), "1.");
  expect(input().value).toBe("1.");
});

test("矢印キーで増減し、変わった値を届けて読み上げる", async () => {
  changed.mockClear();
  await mount(<People />);
  input().focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(input().value).toBe("3");
  expect(changed).toHaveBeenLastCalledWith(3);
  await expect.poll(() => get(HTMLElement, "[role=status]").textContent).toBe("3");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(input().value).toBe("1");
});

test("変換中の矢印キーは、候補を選ぶ操作に譲る", async () => {
  await mount(<People />);
  const event = new KeyboardEvent("keydown", {
    key: "ArrowUp",
    bubbles: true,
    cancelable: true,
    isComposing: true,
  });
  input().dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
  expect(input().value).toBe("2");
});

test("ボタンは名前にラベルを含み、マウスでもキーボードでも1回ずつ進む", async () => {
  await mount(<People />);
  const more = page.getByRole("button", { name: "人数 増やす" });
  await userEvent.click(more);
  expect(input().value).toBe("3");
  await userEvent.click(more);
  expect(input().value).toBe("4");
  await userEvent.keyboard("{Enter}");
  expect(input().value).toBe("5");
  await userEvent.click(page.getByRole("button", { name: "人数 減らす" }));
  expect(input().value).toBe("4");
});

test("押し続けると繰り返し、離すと止まる", async () => {
  await mount(<People />);
  const button = get(HTMLButtonElement, "[data-step='1']");
  button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
  await vi.waitFor(() => expect(Number(input().value)).toBeGreaterThan(4));
  button.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
  const { value } = input();
  // 離したときに届く click。マウスと指では detail が 1 になる
  button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(input().value).toBe(value);
});

test("押し続けたまま外で離しても、次のキーボードの操作を受け取る", async () => {
  await mount(<People />);
  const button = get(HTMLButtonElement, "[data-step='1']");
  button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
  await vi.waitFor(() => expect(Number(input().value)).toBeGreaterThan(4));
  button.dispatchEvent(new PointerEvent("pointerleave"));
  const before = Number(input().value);
  button.focus();
  await userEvent.keyboard("{Enter}");
  expect(Number(input().value)).toBe(before + 1);
});

test("親が断った数は、欄に残らない", async () => {
  await mount(<NumberField label="人数" value={2} />);
  await userEvent.click(page.getByRole("button", { name: "人数 増やす" }));
  expect(input().value).toBe("2");
});

test("親が値を変えると、欄も変わる", async () => {
  function Reset() {
    const [value, setValue] = useState<number | null>(2);
    return (
      <>
        <NumberField label="人数" onValueChange={setValue} value={value} />
        <button onClick={() => setValue(null)} type="button">
          消す
        </button>
      </>
    );
  }
  await mount(<Reset />);
  await userEvent.click(page.getByText("消す"));
  expect(input().value).toBe("");
});

test("axe の違反がない", async () => {
  expect(await violations(await mount(<People />))).toEqual([]);
});
