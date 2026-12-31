import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Accordion, Disclosure } from "../index.ts";
import { mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const open = () =>
  [...document.querySelectorAll("details[open] > summary")].map((s) => s.textContent);

const faq = (exclusive: boolean) => (
  <Accordion aria-label="よくある質問" exclusive={exclusive}>
    <Disclosure open summary="持ち物">
      <p>ありません</p>
      <Disclosure summary="詳しく">
        <p>衣装は貸し出します</p>
      </Disclosure>
    </Disclosure>
    <Disclosure summary="駐車場">
      <p>2台あります</p>
    </Disclosure>
  </Accordion>
);

test("それぞれ別に開け閉めできる", async () => {
  await mount(faq(false));
  await userEvent.click(page.getByText("駐車場"));
  expect(open()).toEqual(["持ち物", "駐車場"]);
  await userEvent.click(page.getByText("持ち物"));
  expect(open()).toEqual(["駐車場"]);
});

test("exclusive は1つだけ開く。中に置いたものは巻き込まない", async () => {
  await mount(faq(true));
  await userEvent.click(page.getByText("詳しく"));
  expect(open()).toEqual(["持ち物", "詳しく"]);
  await userEvent.click(page.getByText("駐車場"));
  expect(open()).toEqual(["詳しく", "駐車場"]);
});

test("Enter と Space で開け閉めする", async () => {
  await mount(
    <Disclosure summary="駐車場">
      <p>2台あります</p>
    </Disclosure>,
  );
  document.querySelector("summary")?.focus();
  await userEvent.keyboard("{Enter}");
  expect(open()).toEqual(["駐車場"]);
  await userEvent.keyboard(" ");
  expect(open()).toEqual([]);
});

test("axe の違反がない", async () => {
  expect(await violations(await mount(faq(false)))).toEqual([]);
});
