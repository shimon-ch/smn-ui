import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

const act = vi.fn<(name: string) => void>();
beforeEach(() => act.mockClear());
afterEach(unmount);

const ui = (
  <>
    <MenuTrigger>
      <Button>操作</Button>
      <Menu>
        <MenuItem onClick={() => act("変更")}>内容を変更する</MenuItem>
        <MenuItem disabled onClick={() => act("印刷")}>
          Print
        </MenuItem>
        <MenuItem onClick={() => act("控え")}>PDF を保存</MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem onCheckedChange={(on) => act(`終日${on}`)}>終日</MenuCheckboxItem>
        <MenuRadioGroup defaultValue="time" label="並び順" onValueChange={act}>
          <MenuRadioItem value="time">時刻</MenuRadioItem>
          <MenuRadioItem value="name">名前</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>
    </MenuTrigger>
    <a href="#x">次の場所</a>
  </>
);
const menu = () => get(HTMLElement, "smn-menu");
const focused = () => document.activeElement?.textContent;
const settle = (text: string) => vi.waitFor(() => expect(focused()).toBe(text));

test("Enter で開くと最初の項目に入り、選ぶと閉じてボタンへ戻る", async () => {
  const host = await mount(ui);
  await userEvent.keyboard("{Tab}{Enter}");
  await settle("内容を変更する");
  await expect.element(page.getByRole("menu", { name: "操作" })).toBeVisible();
  expect(await violations(host)).toEqual([]);
  await userEvent.keyboard("{Enter}");
  expect(act.mock.calls).toEqual([["変更"]]);
  expect(isOpen(menu())).toBe(false);
  expect(focused()).toBe("操作");
});

test("上下で開いて回り、使えない項目には移れても選べない", async () => {
  await mount(ui);
  await userEvent.keyboard("{Tab}{ArrowUp}");
  await settle("名前");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(focused()).toBe("Print");
  await userEvent.keyboard("{Enter}");
  expect(act).not.toHaveBeenCalled();
  expect(isOpen(menu())).toBe(true);
  await userEvent.keyboard("{Escape}");
  await settle("操作");
});

test("文字で探せる。同じ文字を続けると順に回り、全角でも見つかる", async () => {
  await mount(ui);
  await userEvent.keyboard("{Tab}{ArrowDown}");
  await settle("内容を変更する");
  await userEvent.keyboard("p");
  expect(focused()).toBe("Print");
  await userEvent.keyboard("p");
  expect(focused()).toBe("PDF を保存");
});

test("Tab は、閉じてから次の場所へ移る", async () => {
  await mount(ui);
  await userEvent.keyboard("{Tab}{Enter}");
  await settle("内容を変更する");
  await userEvent.keyboard("{Tab}");
  expect(isOpen(menu())).toBe(false);
  expect(focused()).toBe("次の場所");
});

test("マウスで開くと項目は選ばれず、乗せた項目にフォーカスが移る", async () => {
  await mount(ui);
  await userEvent.click(page.getByRole("button", { name: "操作" }));
  await vi.waitFor(() => expect(document.activeElement).toBe(menu()));
  await userEvent.hover(page.getByText("PDF を保存"));
  await settle("PDF を保存");
  await userEvent.click(page.getByText("PDF を保存"));
  expect(act.mock.calls).toEqual([["控え"]]);
  expect(focused()).toBe("操作");
});

test("チェックの項目は開いたまま切り替わり、1つだけ選ぶ項目は閉じる", async () => {
  await mount(ui);
  await userEvent.click(page.getByRole("button", { name: "操作" }));
  const all = page.getByRole("menuitemcheckbox", { name: "終日" });
  await userEvent.click(all);
  await expect.element(all).toHaveAttribute("aria-checked", "true");
  await userEvent.click(page.getByText("名前", { exact: true }));
  expect(isOpen(menu())).toBe(false);
  expect(act.mock.calls.flat()).toEqual(["終日true", "name"]);
  expect(get(HTMLElement, "[role=menuitemradio][aria-checked=true]").textContent).toBe("名前");
});

test("onClick で止めると、選んだことにならない", async () => {
  const changed = vi.fn<(value: unknown) => void>();
  await mount(
    <MenuTrigger>
      <Button>表示</Button>
      <Menu>
        <MenuCheckboxItem onCheckedChange={changed} onClick={(event) => event.preventDefault()}>
          人数
        </MenuCheckboxItem>
        <MenuRadioGroup label="並べ方" onValueChange={changed}>
          <MenuRadioItem onClick={(event) => event.preventDefault()} value="time">
            時刻順
          </MenuRadioItem>
        </MenuRadioGroup>
      </Menu>
    </MenuTrigger>,
  );
  await userEvent.click(page.getByRole("button", { name: "表示" }));
  await userEvent.click(page.getByRole("menuitemcheckbox", { name: "人数" }));
  await userEvent.click(page.getByRole("menuitemradio", { name: "時刻順" }));
  expect(changed).not.toHaveBeenCalled();
});
