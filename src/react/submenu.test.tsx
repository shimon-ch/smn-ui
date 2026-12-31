import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, Menu, MenuBar, MenuItem, MenuTrigger, Submenu } from "../index.ts";
import { isOpen, mount, unmount, violations } from "./testing.tsx";

const act = vi.fn<(name: string) => void>();
beforeEach(() => act.mockClear());
afterEach(unmount);

const nested = (
  <>
    <MenuTrigger>
      <Button>操作</Button>
      <Menu>
        <MenuItem>変更</MenuItem>
        <Submenu label="書き出す">
          <MenuItem onClick={() => act("PDF")}>PDF</MenuItem>
          <Submenu label="画像">
            <MenuItem onClick={() => act("PNG")}>PNG</MenuItem>
          </Submenu>
        </Submenu>
        <Submenu disabled label="送る">
          <MenuItem>メール</MenuItem>
        </Submenu>
      </Menu>
    </MenuTrigger>
    <a href="#x">次の場所</a>
  </>
);
const bar = (
  <>
    <MenuBar aria-label="編集">
      <Submenu label="ファイル">
        <MenuItem>開く</MenuItem>
        <Submenu label="書き出す">
          <MenuItem onClick={() => act("PDF")}>PDF</MenuItem>
        </Submenu>
      </Submenu>
      <Submenu label="表示">
        <MenuItem>拡大</MenuItem>
      </Submenu>
      <MenuItem onClick={() => act("ヘルプ")}>ヘルプ</MenuItem>
    </MenuBar>
    <a href="#x">次の場所</a>
  </>
);
const focused = () => document.activeElement?.textContent;
const settle = (text: string) => vi.waitFor(() => expect(focused()).toBe(text));
const opened = () => [...document.querySelectorAll("smn-menu")].filter(isOpen).length;

test("Submenu: 矢印で開いて入り、戻り、選ぶとすべて閉じる", async () => {
  const host = await mount(nested);
  await userEvent.keyboard("{Tab}{Enter}");
  await settle("変更");
  await userEvent.keyboard("{ArrowDown}{ArrowRight}");
  await settle("PDF");
  await expect.element(page.getByRole("menu", { name: "書き出す" })).toBeVisible();
  expect(await violations(host)).toEqual([]);
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await settle("PNG");
  expect(opened()).toBe(3);
  await userEvent.keyboard("{ArrowLeft}");
  await settle("画像");
  await userEvent.keyboard("{Escape}");
  await settle("書き出す");
  expect(opened()).toBe(1);
  await userEvent.keyboard("{ArrowRight}");
  await settle("PDF");
  await userEvent.keyboard("{Enter}");
  expect(act.mock.calls).toEqual([["PDF"]]);
  expect(opened()).toBe(0);
  expect(focused()).toBe("操作");
});

test("Submenu: 使えないものは開かず、Tab はすべて閉じて次へ移る", async () => {
  await mount(nested);
  await userEvent.keyboard("{Tab}{ArrowUp}");
  await settle("送る");
  await userEvent.keyboard("{ArrowRight}");
  expect(opened()).toBe(1);
  await userEvent.keyboard("{ArrowUp}{ArrowRight}");
  await settle("PDF");
  await userEvent.keyboard("{Tab}");
  expect(opened()).toBe(0);
  expect(focused()).toBe("次の場所");
});

test("Submenu: 乗せると開き、続けて押しても閉じず、隣に移ると閉じる", async () => {
  await mount(nested);
  await userEvent.click(page.getByRole("button", { name: "操作" }));
  const item = page.getByRole("menuitem", { name: "書き出す" });
  await userEvent.hover(item);
  await vi.waitFor(() => expect(opened()).toBe(2));
  expect(focused()).toBe("書き出す");
  await userEvent.click(item);
  expect(opened()).toBe(2);
  await userEvent.keyboard("{ArrowDown}");
  expect(focused()).toBe("送る");
  await userEvent.hover(page.getByRole("menuitem", { name: "PDF" }));
  await settle("PDF");
  await userEvent.hover(page.getByRole("menuitem", { name: "変更" }));
  await vi.waitFor(() => expect(opened()).toBe(1));
  expect(focused()).toBe("変更");
});

test("MenuBar: 止まる場所は1つで、開いている間は隣へ移ると続けて開く", async () => {
  const host = await mount(bar);
  expect(await violations(host)).toEqual([]);
  await userEvent.keyboard("{Tab}{ArrowRight}");
  expect(focused()).toBe("表示");
  expect(opened()).toBe(0);
  await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
  await settle("開く");
  await userEvent.keyboard("{ArrowRight}");
  await settle("表示");
  await expect.element(page.getByRole("menu", { name: "表示" })).toBeVisible();
  expect(opened()).toBe(1);
  await userEvent.keyboard("{ArrowDown}");
  await settle("拡大");
  await userEvent.keyboard("{ArrowRight}");
  await settle("ヘルプ");
  expect(opened()).toBe(0);
  await userEvent.keyboard("{Tab}");
  expect(focused()).toBe("次の場所");
});

test("MenuBar: 中のメニューの奥からも隣へ移れ、選ぶとバーへ戻る", async () => {
  await mount(bar);
  await userEvent.keyboard("{Tab}{ArrowDown}");
  await settle("開く");
  await userEvent.keyboard("{ArrowDown}{ArrowRight}");
  await settle("PDF");
  await userEvent.keyboard("{ArrowRight}");
  await settle("表示");
  expect(opened()).toBe(1);
  await userEvent.keyboard("{ArrowLeft}{ArrowDown}{ArrowDown}{ArrowRight}");
  await settle("PDF");
  await userEvent.keyboard("{Enter}");
  expect(act.mock.calls).toEqual([["PDF"]]);
  expect(opened()).toBe(0);
  expect(focused()).toBe("ファイル");
});

test("MenuBar: 1つ開いている間だけ、乗せると開く", async () => {
  await mount(bar);
  await userEvent.hover(page.getByRole("menuitem", { name: "表示" }));
  expect(opened()).toBe(0);
  expect(document.activeElement).toBe(document.body);
  await userEvent.click(page.getByRole("menuitem", { name: "ファイル" }));
  await vi.waitFor(() => expect(opened()).toBe(1));
  await userEvent.hover(page.getByRole("menuitem", { name: "表示" }));
  await expect.element(page.getByRole("menu", { name: "表示" })).toBeVisible();
  expect(opened()).toBe(1);
});
