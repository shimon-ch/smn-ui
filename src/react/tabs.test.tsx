import { StrictMode, useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  IconButton,
  Select,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  Toolbar,
  Button,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const parts = (
  <>
    <TabList aria-label="予約">
      <Tab value="今日 明日">今日</Tab>
      <Tab value="wait">確認待ち</Tab>
      <Tab disabled value="off">
        休み
      </Tab>
      <Tab value="done">済み</Tab>
    </TabList>
    <TabPanel value="今日 明日">10時の予約</TabPanel>
    <TabPanel value="wait">
      <a href="#x">高橋さん</a>
    </TabPanel>
    <TabPanel value="off">なし</TabPanel>
    <TabPanel value="done">昨日の予約</TabPanel>
  </>
);
const panel = () => page.getByRole("tabpanel");
const focused = () => document.activeElement?.textContent;

test("Tabs: 矢印キーで切り替わり、使えないものを飛ばして、端で回る", async () => {
  const changed = vi.fn<(value: string) => void>();
  const host = await mount(
    <StrictMode>
      <Tabs defaultValue="今日 明日" onValueChange={changed}>
        {parts}
      </Tabs>
    </StrictMode>,
  );
  await userEvent.keyboard("{Tab}");
  expect(focused()).toBe("今日");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(changed.mock.calls.flat()).toEqual(["wait", "done"]);
  await expect.element(panel()).toHaveTextContent("昨日の予約");
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(panel()).toHaveAccessibleName("今日");
  expect(await violations(host)).toEqual([]);
});

test("Tabs: 面の中に移れるものがあれば、Tab で直接そこへ移る", async () => {
  await mount(<Tabs defaultValue="今日 明日">{parts}</Tabs>);
  await userEvent.click(page.getByRole("tab", { name: "今日" }));
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.role).toBe("tabpanel");
  await userEvent.click(page.getByRole("tab", { name: "確認待ち" }));
  expect(get(HTMLElement, "[role=tabpanel]:not([hidden])").hasAttribute("tabindex")).toBe(false);
});

test("Tabs: manual では、押すまで切り替えず、出て戻ると選んだものに入る", async () => {
  await mount(
    <Tabs defaultValue="今日 明日" manual>
      {parts}
    </Tabs>,
  );
  await userEvent.keyboard("{Tab}{ArrowRight}");
  expect(focused()).toBe("確認待ち");
  await expect.element(panel()).toHaveTextContent("10時の予約");
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.role).toBe("tabpanel");
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(focused()).toBe("今日");
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await expect.element(panel()).toHaveTextContent("高橋さん");
});

test("Tabs: 値を React が持つとき、親が断れば切り替わらず、親からも切り替えられる", async () => {
  function Page() {
    const [value, setValue] = useState("wait");
    return (
      <>
        <Tabs onValueChange={(next) => next !== "done" && setValue(next)} value={value}>
          {parts}
        </Tabs>
        <button onClick={() => setValue("done")} type="button">
          済みを見る
        </button>
      </>
    );
  }
  await mount(<Page />);
  await expect.element(panel()).toHaveTextContent("高橋さん");
  await userEvent.click(page.getByRole("tab", { name: "済み" }));
  await expect.element(panel()).toHaveTextContent("高橋さん");
  await userEvent.click(page.getByText("済みを見る"));
  await expect.element(panel()).toHaveTextContent("昨日の予約");
});

test("Tabs: ページ内の検索で見つかった面に切り替わる", async () => {
  await mount(<Tabs defaultValue="今日 明日">{parts}</Tabs>);
  const last = [...document.querySelectorAll("[role=tabpanel]")].at(-1);
  expect(last?.getAttribute("hidden")).toBe("until-found");
  expect(last?.ariaHidden).toBe("true");
  last?.dispatchEvent(new Event("beforematch", { bubbles: true }));
  await expect.element(panel()).toHaveTextContent("昨日の予約");
});

test("Tabs: 後から足した Tab も、選んだものとしては出ない", async () => {
  function Page() {
    const [more, setMore] = useState(false);
    return (
      <>
        <button onClick={() => setMore(true)} type="button">
          足す
        </button>
        <Tabs defaultValue="a">
          <TabList aria-label="予約">
            {more && <Tab value="a">最初</Tab>}
            <Tab value="b">次</Tab>
          </TabList>
          {more && <TabPanel value="a">最初の面</TabPanel>}
          <TabPanel value="b">次の面</TabPanel>
        </Tabs>
      </>
    );
  }
  await mount(<Page />);
  await userEvent.click(page.getByRole("tab", { name: "次" }));
  await userEvent.click(page.getByText("足す"));
  await expect.element(panel()).toHaveTextContent("次の面");
});

const tools = (
  <Toolbar aria-label="予約の操作">
    <Button>確認済みにする</Button>
    <IconButton label="印刷">
      <svg aria-hidden="true" />
    </IconButton>
    <TextField label="名前で探す" />
    <Select label="並び順">
      <option>時刻</option>
      <option>名前</option>
    </Select>
  </Toolbar>
);

test("Toolbar: Tab で1回だけ止まり、最後にいた場所へ戻る", async () => {
  const host = await mount(
    <>
      {tools}
      <a href="#x">次の場所</a>
    </>,
  );
  await userEvent.keyboard("{Tab}{ArrowRight}");
  expect(document.activeElement?.ariaLabel).toBe("印刷");
  await userEvent.keyboard("{Tab}");
  expect(focused()).toBe("次の場所");
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(document.activeElement?.ariaLabel).toBe("印刷");
  await userEvent.keyboard("{Home}{ArrowLeft}");
  expect(focused()).toBe("確認済みにする");
  expect(await violations(host)).toEqual([]);
});

test("Toolbar: 入力欄では矢印キーが文字の間を移り、Tab で隣へ出られる", async () => {
  await mount(tools);
  await userEvent.keyboard("{Tab}{ArrowRight}{ArrowRight}");
  expect(document.activeElement?.tagName).toBe("INPUT");
  await userEvent.keyboard("ab{ArrowLeft}{ArrowRight}");
  expect(document.activeElement?.tagName).toBe("INPUT");
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.tagName).toBe("SELECT");
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement?.tagName).toBe("INPUT");
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(document.activeElement?.ariaLabel).toBe("印刷");
});

test("Toolbar: 止まる場所のボタンが使えなくなっても、中に入れる", async () => {
  function Page() {
    const [off, setOff] = useState(false);
    return (
      <>
        <Toolbar aria-label="操作">
          <Button disabled={off}>送る</Button>
          <Button>戻す</Button>
        </Toolbar>
        <button onClick={() => setOff(true)} type="button">
          止める
        </button>
      </>
    );
  }
  await mount(<Page />);
  await userEvent.click(page.getByText("止める"));
  const entry = () => get(HTMLElement, "smn-toolbar :enabled[tabindex='0']").textContent;
  await vi.waitFor(() => expect(entry()).toBe("戻す"));
});
