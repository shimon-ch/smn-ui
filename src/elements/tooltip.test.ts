import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import "./tooltip.ts";

afterEach(() => document.body.replaceChildren());

const html = `<button interestfor="tip">保存</button><smn-tooltip id="tip">下書きに残します</smn-tooltip>`;

test("React なしで使える。外して付け直しても動く", async () => {
  document.body.innerHTML = html;
  document.body.replaceChildren();
  document.body.innerHTML = html;
  const tip = document.querySelector("smn-tooltip");
  expect(tip?.getAttribute("role")).toBe("tooltip");
  await userEvent.hover(page.getByRole("button"));
  await vi.waitFor(() => expect(tip?.matches(":popover-open")).toBe(true));
});
