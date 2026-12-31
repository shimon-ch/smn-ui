import { afterEach, expect, test } from "vite-plus/test";
import { Button } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

test("頼まれるまで送信しない", async () => {
  await mount(<Button>確かめる</Button>);
  expect(get(HTMLButtonElement, "button").type).toBe("button");
  await mount(<Button type="submit">登録する</Button>);
  expect(get(HTMLButtonElement, "button").type).toBe("submit");
});

test.each(["light", "dark"])("%s の配色で、どの変種も axe の違反がない", async (scheme) => {
  document.documentElement.style.colorScheme = scheme;
  document.documentElement.style.background = "var(--smn-color-background)";
  const host = await mount(
    <>
      <Button>戻る</Button>
      <Button variant="main">登録する</Button>
      <Button variant="danger">取り消す</Button>
      <Button variant="text">入力を消す</Button>
      <Button disabled>送信済み</Button>
    </>,
  );
  expect(await violations(host)).toEqual([]);
  document.documentElement.removeAttribute("style");
});

test("画面の一部だけで上書きしても、文字の色が選び直される", async () => {
  const host = await mount(<Button variant="main">登録する</Button>);
  host.style.setProperty("--smn-color-accent", "#ffe14d");
  host.style.setProperty("--smn-color-on-accent", "#161719");
  expect(await violations(host)).toEqual([]);
  if (!CSS.supports("color", "contrast-color(red)")) return;
  host.style.removeProperty("--smn-color-on-accent");
  expect(await violations(host)).toEqual([]);
});
