import { StrictMode, useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Button,
  GridList,
  GridListItem,
  ListBox,
  ListBoxGroup,
  ListBoxOption,
  Menu,
  MenuItem,
  MenuTrigger,
  NavigationTree,
  NavigationTreeGroup,
  NavigationTreeItem,
  Popover,
  PopoverTrigger,
  TagGroup,
  type TagItem,
  TokenField,
  ToggleButtonGroup,
  ToggleOption,
  Tree,
  TreeItem,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const press = (keys: string) => userEvent.keyboard(keys);
const focused = () => document.activeElement?.getAttribute("data-value");
const selected = () =>
  [...document.querySelectorAll<HTMLElement>("[aria-selected=true]")].map(
    (item) => item.dataset["value"],
  );

const colors = (
  <>
    <ListBoxOption value="red">赤</ListBoxOption>
    <ListBoxOption description="空の色" value="blue">
      青
    </ListBoxOption>
    <ListBoxOption disabled value="green">
      緑
    </ListBoxOption>
    <ListBoxOption value="black">黒</ListBoxOption>
  </>
);

test("ListBox: 選んだものから始まり、移るだけでは選ばない。選べないものにも移れる", async () => {
  const changed = vi.fn<(value: string) => void>();
  const host = await mount(
    <StrictMode>
      <ListBox aria-label="色" defaultValue="blue" onValueChange={changed} selection="single">
        {colors}
      </ListBox>
    </StrictMode>,
  );
  await press("{Tab}");
  expect(focused()).toBe("blue");
  await press("{ArrowDown}");
  expect(focused()).toBe("green");
  await press(" {Enter}");
  expect(changed).not.toHaveBeenCalled();
  await press("{ArrowDown}{ArrowDown}");
  expect(focused()).toBe("black");
  expect(selected()).toEqual(["blue"]);
  await press("{Enter}");
  expect(selected()).toEqual(["black"]);
  await press("{Enter}{Home}");
  expect(focused()).toBe("red");
  await userEvent.click(page.getByRole("option", { name: "青" }));
  expect(changed.mock.calls.flat()).toEqual(["black", "blue"]);
  await expect
    .element(page.getByRole("option", { name: "青" }))
    .toHaveAccessibleDescription("空の色");
  expect(await violations(host)).toEqual([]);
});

test("ListBox: いくつも選べる。Shift で続けて選び、Ctrl と A ですべて選ぶ", async () => {
  const host = await mount(
    <form>
      <ListBox aria-label="色" name="color" selection="multiple">
        <ListBoxGroup label="よく使う">{colors}</ListBoxGroup>
      </ListBox>
    </form>,
  );
  const sent = () => new FormData(get(HTMLFormElement, "form")).getAll("color");
  await press("{Tab} ");
  expect(selected()).toEqual(["red"]);
  await press("{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}");
  expect(selected()).toEqual(["red", "blue", "black"]);
  expect(sent()).toEqual(["red", "blue", "black"]);
  await press("{Shift>}{ArrowUp}{ArrowUp}{/Shift}");
  expect(selected()).toEqual(["red", "blue"]);
  await press("{Control>}a{/Control}");
  expect(selected()).toEqual(["red", "blue", "black"]);
  await press("{Control>}a{/Control}");
  expect(selected()).toEqual([]);
  await userEvent.click(page.getByRole("option", { name: "赤" }));
  await userEvent.click(page.getByRole("option", { name: "黒" }), { modifiers: ["Shift"] });
  expect(selected()).toEqual(["red", "blue", "black"]);
  await expect.element(page.getByRole("group", { name: "よく使う" })).toBeVisible();
  expect(await violations(host)).toEqual([]);
});

test("ListBox: 移ってから Shift を押すと、そこから続けて選ぶ", async () => {
  await mount(
    <ListBox aria-label="色" selection="multiple">
      {colors}
    </ListBox>,
  );
  await press("{Tab} {End}{Shift>}{ArrowUp}{/Shift}");
  expect(selected()).toEqual(["red", "black"]);
});

test("ListBox: 文字で移る。渡した値が変わらなければ、選んだように見せない", async () => {
  await mount(
    <ListBox aria-label="色" selection="single" value="red">
      <ListBoxOption value="red">Red</ListBoxOption>
      <ListBoxOption value="dark blue">Dark Blue</ListBoxOption>
      <ListBoxOption value="dark green">Dark Green</ListBoxOption>
    </ListBox>,
  );
  await press("{Tab}dark g");
  expect(focused()).toBe("dark green");
  await userEvent.click(page.getByRole("option", { name: "Dark Blue" }));
  expect(selected()).toEqual(["red"]);
});

function Files({ onAction }: { onAction?: (value: string) => void }) {
  const [files, setFiles] = useState(["見積書", "請求書", "納品書"]);
  return (
    <GridList aria-label="ファイル" selection="multiple" {...(onAction && { onAction })}>
      {files.map((file) => (
        <GridListItem
          actions={
            <>
              <Button>名前を変える</Button>
              <Button onClick={() => setFiles(files.filter((other) => other !== file))}>
                消す
              </Button>
            </>
          }
          description="12 KB"
          key={file}
          value={file}
        >
          {file}
        </GridListItem>
      ))}
    </GridList>
  );
}
const text = () => document.activeElement?.textContent;

test("GridList: 縦は行、横は行の中の操作。Tab で止まるのは1か所", async () => {
  const acted = vi.fn<(value: string) => void>();
  const host = await mount(
    <>
      <Files onAction={acted} />
      <button type="button">次</button>
    </>,
  );
  await press("{Tab}{ArrowDown}");
  expect(focused()).toBe("請求書");
  await press("{ArrowRight}");
  expect(text()).toBe("名前を変える");
  await press("{ArrowRight}{ArrowRight}");
  expect(text()).toBe("消す");
  await press("{ArrowUp}");
  expect(focused()).toBe("見積書");
  await press(" {Enter}");
  expect(selected()).toEqual(["見積書"]);
  expect(acted.mock.calls.flat()).toEqual(["見積書"]);
  await press("{ArrowRight}{ArrowLeft}");
  expect(focused()).toBe("見積書");
  await press("{Tab}");
  expect(text()).toBe("次");
  expect(await violations(host)).toEqual([]);
});

test("GridList: 行の中の操作では選ばない。行を消すと、同じ場所の行へ移る", async () => {
  await mount(<Files />);
  await userEvent.click(page.getByRole("button", { name: "消す" }).nth(1));
  await expect.poll(focused).toBe("納品書");
  expect(selected()).toEqual([]);
  await userEvent.click(page.getByText("12 KB").first());
  expect(selected()).toEqual(["見積書"]);
});

test("GridList: 選ばない一覧では、押すと onAction を呼ぶ", async () => {
  const acted = vi.fn<(value: string) => void>();
  await mount(
    <GridList aria-label="行き先" onAction={acted}>
      <GridListItem value="a">京都</GridListItem>
      <GridListItem disabled value="b">
        奈良
      </GridListItem>
    </GridList>,
  );
  await userEvent.click(page.getByText("京都"));
  await userEvent.click(page.getByText("奈良"));
  expect(acted.mock.calls.flat()).toEqual(["a"]);
  expect(document.querySelector("[aria-selected]")).toBeNull();
});

function Conditions({ first }: { first: readonly TagItem[] }) {
  const [items, setItems] = useState(first);
  return (
    <>
      <TagGroup
        aria-label="絞り込み"
        items={items}
        onRemove={(value) => setItems(items.filter((item) => item.value !== value))}
      />
      <button type="button">次</button>
    </>
  );
}

test("TagGroup: 矢印で移り、Delete で外す。外した後も迷わない", async () => {
  const host = await mount(
    <Conditions
      first={["東京", "駅から5分", "ペット可"].map((label) => ({ value: label, label }))}
    />,
  );
  const name = () => document.activeElement?.getAttribute("aria-label");
  expect(await violations(host)).toEqual([]);
  await press("{Tab}{ArrowRight}");
  expect(name()).toBe("駅から5分を外す");
  await press("{Delete}");
  await expect.poll(name).toBe("ペット可を外す");
  await press("{Backspace}");
  await expect.poll(name).toBe("東京を外す");
  await userEvent.click(page.getByRole("button", { name: "東京を外す" }));
  await expect.poll(name).toBe("絞り込み");
  await press("{Tab}");
  expect(text()).toBe("次");
});

test("TokenField: Enter か「、」で決まり、空の欄で Backspace を押すと最後の札へ移る", async () => {
  const sent = vi.fn<() => void>();
  const host = await mount(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        sent();
      }}
    >
      <TokenField defaultValue={["経理"]} label="タグ" name="tag" />
    </form>,
  );
  const input = page.getByRole("textbox", { name: "タグ" });
  const values = () => new FormData(get(HTMLFormElement, "form")).getAll("tag");
  await userEvent.click(input);
  await press("至急{Enter}");
  expect(values()).toEqual(["経理", "至急"]);
  await userEvent.fill(input, "来月、至急、 再来月 、");
  expect(values()).toEqual(["経理", "至急", "来月", "再来月"]);
  await expect.element(input).toHaveValue("");
  expect(sent).not.toHaveBeenCalled();
  await press("{Backspace}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("再来月を外す");
  for (const next of ["来月を外す", "至急を外す", "経理を外す", null]) {
    await press("{Delete}");
    await expect.poll(() => document.activeElement?.getAttribute("aria-label")).toBe(next);
  }
  await expect.element(input).toHaveFocus();
  expect(values()).toEqual([]);
  await press("{Enter}");
  expect(sent).toHaveBeenCalledOnce();
  await press("書きかけ{Tab}");
  expect(values()).toEqual(["書きかけ"]);
  expect(await violations(host)).toEqual([]);
});

test("TokenField: 変換中の Enter では決めない。貼った表は、行ごとに分ける", async () => {
  const changed = vi.fn<(value: readonly string[]) => void>();
  await mount(
    <>
      <textarea aria-label="表" defaultValue={"\n大阪\n名古屋\n"} />
      <TokenField label="宛先" onValueChange={changed} />
    </>,
  );
  const input = page.getByRole("textbox", { name: "宛先" });
  await userEvent.click(page.getByRole("textbox", { name: "表" }));
  await press("{Control>}a{/Control}");
  await userEvent.copy();
  await userEvent.fill(input, "とうきょう");
  const enter = { key: "Enter", bubbles: true, cancelable: true, isComposing: true };
  document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", enter));
  expect(changed).not.toHaveBeenCalled();
  await userEvent.paste();
  await expect.poll(() => changed.mock.lastCall?.[0]).toEqual(["とうきょう", "大阪", "名古屋"]);
});

test("ToggleButtonGroup: 1つを選ぶときはラジオ、いくつも選ぶときはチェックとして読める", async () => {
  const single = vi.fn<(value: string) => void>();
  const multiple = vi.fn<(value: readonly string[]) => void>();
  const host = await mount(
    <form>
      <ToggleButtonGroup aria-label="表示" defaultValue="list" name="view" onValueChange={single}>
        <ToggleOption value="list">一覧</ToggleOption>
        <ToggleOption value="map">地図</ToggleOption>
      </ToggleButtonGroup>
      <ToggleButtonGroup aria-label="書式" multiple onValueChange={multiple}>
        <ToggleOption value="bold">太字</ToggleOption>
        <ToggleOption value="line">下線</ToggleOption>
      </ToggleButtonGroup>
    </form>,
  );
  await expect.element(page.getByRole("radiogroup", { name: "表示" })).toBeVisible();
  await userEvent.click(page.getByText("地図"));
  await expect.element(page.getByRole("radio", { name: "地図" })).toBeChecked();
  expect(new FormData(get(HTMLFormElement, "form")).get("view")).toBe("map");
  expect(single.mock.calls.flat()).toEqual(["map"]);
  await userEvent.click(page.getByRole("checkbox", { name: "下線" }));
  await userEvent.click(page.getByRole("checkbox", { name: "太字" }));
  await userEvent.click(page.getByRole("checkbox", { name: "下線" }));
  expect(multiple.mock.lastCall).toEqual([["bold"]]);
  expect(await violations(host)).toEqual([]);
});

const places = (
  <>
    <TreeItem label="関東" value="kanto">
      <TreeItem label="東京" value="tokyo">
        <TreeItem label="渋谷" value="shibuya" />
      </TreeItem>
      <TreeItem disabled label="千葉" value="chiba" />
    </TreeItem>
    <TreeItem label="関西" value="kansai">
      <TreeItem label="大阪" value="osaka" />
    </TreeItem>
  </>
);

test("Tree: 右で開いて中へ、左で親へ戻って閉じる", async () => {
  const opened = vi.fn<(value: readonly string[]) => void>();
  const host = await mount(
    <StrictMode>
      <Tree aria-label="地域" onExpandedChange={opened} selection="single">
        {places}
      </Tree>
    </StrictMode>,
  );
  await press("{Tab}{ArrowRight}");
  expect(focused()).toBe("kanto");
  await press("{ArrowRight}");
  expect(focused()).toBe("tokyo");
  await press("{ArrowRight}{ArrowRight}{ArrowRight}");
  expect(focused()).toBe("shibuya");
  expect(opened.mock.lastCall).toEqual([["kanto", "tokyo"]]);
  await press("{Enter}");
  expect(selected()).toEqual(["shibuya"]);
  expect(await violations(host)).toEqual([]);
  await press("{ArrowLeft}{ArrowLeft}");
  expect(focused()).toBe("tokyo");
  await expect.element(page.getByText("渋谷")).not.toBeVisible();
  await press("{ArrowDown}{ArrowDown}");
  expect(focused()).toBe("kansai");
  await expect
    .element(page.getByRole("treeitem", { name: "関東", exact: true }))
    .toHaveAttribute("aria-expanded", "true");
});

test("Tree: 閉じた項目の印を押すと開き、名前を押すと選ぶ", async () => {
  await mount(
    <Tree aria-label="地域" defaultExpanded={["kanto"]} selection="multiple">
      {places}
    </Tree>,
  );
  const mark = get(HTMLElement, '[data-value="kansai"] [data-toggle]');
  await userEvent.click(mark);
  await expect.element(page.getByText("大阪")).toBeVisible();
  expect(selected()).toEqual([]);
  await userEvent.click(page.getByText("関西"));
  await userEvent.click(page.getByText("東京"));
  await userEvent.click(page.getByText("千葉"));
  expect(selected()).toEqual(["tokyo", "kansai"]);
});

test("Tree: 選ばない木では、行のどこを押しても、Enter でも開く", async () => {
  await mount(<Tree aria-label="地域">{places}</Tree>);
  await userEvent.click(page.getByText("関東"));
  await expect.element(page.getByText("東京")).toBeVisible();
  await press("{Enter}");
  await expect.element(page.getByText("東京")).not.toBeVisible();
  expect(document.querySelector("[aria-selected]")).toBeNull();
});

test("Tree: 中にいるまま閉じると、閉じた項目へ移る", async () => {
  await mount(
    <Tree aria-label="地域" defaultExpanded={["kansai"]}>
      {places}
    </Tree>,
  );
  await press("{Tab}{End}");
  expect(focused()).toBe("osaka");
  await userEvent.click(page.getByText("関西"));
  await expect.poll(focused).toBe("kansai");
});

test("NavigationTree: リンクと開け閉めが、標準のまま働く", async () => {
  const host = await mount(
    <NavigationTree aria-label="説明書">
      <NavigationTreeItem>
        <a href="#start">はじめに</a>
      </NavigationTreeItem>
      <NavigationTreeGroup defaultOpen label="部品">
        <NavigationTreeItem>
          <a aria-current="page" href="#button">
            Button
          </a>
        </NavigationTreeItem>
      </NavigationTreeGroup>
      <NavigationTreeGroup label="決まり">
        <NavigationTreeItem>
          <a href="#color">色</a>
        </NavigationTreeItem>
      </NavigationTreeGroup>
    </NavigationTree>,
  );
  await expect.element(page.getByRole("link", { name: "Button" })).toBeVisible();
  await expect.element(page.getByText("色")).not.toBeVisible();
  await userEvent.click(page.getByText("決まり"));
  await expect.element(page.getByRole("link", { name: "色" })).toBeVisible();
  expect(await violations(host)).toEqual([]);
});

test("Tree: 閉じた枝の中や、一覧から外した項目を選んだまま、ほかを選べる", async () => {
  const changed = vi.fn<(value: readonly string[]) => void>();
  const tree = (all: boolean) => (
    <Tree
      aria-label="店の場所"
      defaultExpanded={["kanto"]}
      defaultValue={["tokyo", "osaka"]}
      onValueChange={changed}
      selection="multiple"
    >
      <TreeItem label="関東" value="kanto">
        <TreeItem label="東京" value="tokyo" />
      </TreeItem>
      {all && <TreeItem label="大阪" value="osaka" />}
      <TreeItem label="京都" value="kyoto" />
    </Tree>
  );
  function Shops() {
    const [all, setAll] = useState(true);
    return (
      <>
        {tree(all)}
        <Button onClick={() => setAll(false)}>絞り込む</Button>
      </>
    );
  }
  await mount(<Shops />);
  await press("{Tab}{Home}{ArrowLeft}");
  await userEvent.click(page.getByRole("button", { name: "絞り込む" }));
  await userEvent.click(page.getByRole("treeitem", { name: "京都" }));
  expect(changed).toHaveBeenLastCalledWith(["tokyo", "osaka", "kyoto"]);
  await press("{Control>}a{/Control}");
  expect(changed).toHaveBeenLastCalledWith(["tokyo", "osaka", "kyoto", "kanto"]);
  await press("{Control>}a{/Control}");
  expect(changed).toHaveBeenLastCalledWith(["tokyo", "osaka"]);
});

test("GridList: 行の中の操作にいる間も、Tab で一覧の外へ出る", async () => {
  await mount(
    <>
      <GridList aria-label="ファイル" defaultValue="b" selection="single">
        <GridListItem actions={<Button>消す</Button>} value="a">
          見積書
        </GridListItem>
        <GridListItem value="b">請求書</GridListItem>
      </GridList>
      <Button>次</Button>
    </>,
  );
  await press("{Tab}{ArrowUp}{ArrowRight}");
  expect(document.activeElement?.textContent).toBe("消す");
  await press("{Tab}");
  expect(document.activeElement?.textContent).toBe("次");
});

/** 描き直しを挟まずに、続けて操作する。画面の更新が遅れる機械で起きる */
const atOnce = (...keys: string[]) => {
  for (const key of keys) {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
  }
};

test("描き直しを待たずに続けて選んでも、前の選択を失わない", async () => {
  await mount(
    <ListBox aria-label="色" selection="multiple">
      {colors}
    </ListBox>,
  );
  await press("{Tab}");
  atOnce(" ", "ArrowDown", " ", "End", " ", " ");
  await expect.poll(selected).toEqual(["red", "blue"]);
});

test("描き直しを待たずに続けて札を外しても、外したものは戻らない", async () => {
  await mount(
    <form>
      <TokenField defaultValue={["経理", "人事", "広報"]} label="宛先" name="to" />
    </form>,
  );
  const [first, second] = document.querySelectorAll<HTMLElement>("button[data-remove]");
  first?.click();
  second?.click();
  await expect
    .poll(() => new FormData(get(HTMLFormElement, "form")).getAll("to"))
    .toEqual(["広報"]);
});

test("描き直しを待たずに続けて枝を開いても、どちらも開く", async () => {
  await mount(
    <Tree aria-label="場所">
      <TreeItem label="関東" value="kanto">
        <TreeItem label="渋谷" value="shibuya" />
      </TreeItem>
      <TreeItem label="関西" value="kansai">
        <TreeItem label="梅田" value="umeda" />
      </TreeItem>
    </Tree>,
  );
  await press("{Tab}");
  atOnce("ArrowRight", "End", "ArrowRight");
  await expect
    .poll(() => document.querySelectorAll("[role=treeitem][aria-expanded=true]").length)
    .toBe(2);
});

const spoken = () =>
  [...document.querySelectorAll("[role=status]")].map((status) => status.textContent).join("");

test("TokenField: 入ったことと、もう入っていることを読み上げる", async () => {
  await mount(<TokenField defaultValue={["経理"]} label="タグ" />);
  await userEvent.click(page.getByRole("textbox", { name: "タグ" }));
  await press("至急{Enter}");
  await expect.poll(spoken).toBe("至急を入れました");
  await press("経理{Enter}");
  await expect.poll(spoken).toBe("経理はもう入っています");

  // 置き換えの記号に見える文字も、そのまま伝える
  await press("US$$$&{Enter}");
  await expect.poll(spoken).toBe("US$$$&を入れました");
  await expect.element(page.getByRole("button", { name: "US$$$&を外す" })).toBeVisible();
});

test("TokenField: 使う側が断った言葉は、入ったと読み上げない", async () => {
  await mount(<TokenField label="タグ" onValueChange={() => {}} value={[]} />);
  await userEvent.click(page.getByRole("textbox", { name: "タグ" }));
  await press("至急{Enter}");
  await new Promise((done) => setTimeout(done, 400));
  expect(spoken()).toBe("");
});

test("GridList: 行から開いた Menu や Popover の中のキーと押す操作は、行に届かない", async () => {
  await mount(
    <GridList aria-label="書類" selection="multiple">
      <GridListItem value="a">
        見積書
        <MenuTrigger>
          <Button>操作</Button>
          <Menu>
            <MenuItem>名前を変える</MenuItem>
            <MenuItem>消す</MenuItem>
          </Menu>
        </MenuTrigger>
        <PopoverTrigger>
          <Button>詳しく</Button>
          <Popover aria-label="詳しく">
            <span>12 KB</span>
            <Button>写す</Button>
          </Popover>
        </PopoverTrigger>
      </GridListItem>
      <GridListItem value="b">請求書</GridListItem>
    </GridList>,
  );
  await press("{Tab}{ArrowRight}{Enter}");
  await expect.poll(text).toBe("名前を変える");
  await press("{ArrowRight}");
  expect(text()).toBe("名前を変える");
  await press("{Escape}");
  await expect.poll(text).toBe("操作");
  // 開いていても、行の中を移る先には数えない
  await press("{ArrowRight}");
  expect(text()).toBe("詳しく");
  await press("{Enter}");
  await expect.element(page.getByText("12 KB")).toBeVisible();
  await userEvent.click(page.getByText("12 KB"));
  expect(selected()).toEqual([]);
  const copy = page.getByRole("button", { name: "写す" });
  await expect.element(copy).toHaveProperty("tabIndex", 0);
  await userEvent.click(copy);
  await press("{ArrowDown}");
  await expect.element(copy).toHaveFocus();
});
