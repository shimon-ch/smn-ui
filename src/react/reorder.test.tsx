import { StrictMode, useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Dialog,
  DialogTrigger,
  Button,
  GridList,
  GridListItem,
  List,
  moveItem,
  Reorder,
  ReorderHandle,
  Table,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const press = (keys: string) => userEvent.keyboard(keys);
const NAMES = ["牛乳", "パン", "卵"];
const order = () =>
  [...document.querySelectorAll<HTMLElement>("[data-reorder]")].map(
    (handle) => handle.dataset["reorder"],
  );
const handle = (name: string) => page.getByRole("button", { name: `${name}を動かす` });
const handleElement = (name: string) => get(HTMLButtonElement, `[data-reorder="${name}"]`);
const itemOf = (name: string) => get(HTMLElement, `li:has([data-reorder="${name}"])`);
const focusedName = () =>
  document.activeElement instanceof HTMLElement
    ? document.activeElement.dataset["reorder"]
    : undefined;

function Shopping({ names = NAMES, refuse = false }: { names?: string[]; refuse?: boolean }) {
  const [items, setItems] = useState(names);
  return (
    <Reorder onReorder={(from, to) => !refuse && setItems(moveItem(items, from, to))}>
      <List marker="none">
        {items.map((name) => (
          <li key={name}>
            <ReorderHandle label={name} /> {name}
          </li>
        ))}
      </List>
    </Reorder>
  );
}

/** 本物の指の代わり。作った pointerId は、ブラウザが知らないので捕まえられない */
function pointer(name: string) {
  const target = handleElement(name);
  target.setPointerCapture = () => {};
  const box = target.getBoundingClientRect();
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
  const fire = (type: string, dy: number, init: PointerEventInit = {}) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        pointerId: 7,
        clientX: x,
        clientY: y + dy,
        ...init,
      }),
    );
  return fire;
}
const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

test("Reorder: 押してメニューから動かす。フォーカスはつまみに残り、動いた先を知らせる", async () => {
  const host = await mount(
    <StrictMode>
      <Shopping />
    </StrictMode>,
  );
  await press("{Tab}{Enter}");
  await expect.element(page.getByRole("menuitem", { name: "下へ動かす" })).toBeVisible();
  // いちばん上にいるので、上へは動かせない。あることは分かる
  const up = page.getByRole("menuitem", { name: "上へ動かす" }).first();
  await expect.element(up).toHaveAttribute("aria-disabled", "true");
  expect(await violations(host)).toEqual([]);
  await press("{ArrowDown}{Enter}");
  expect(order()).toEqual(["パン", "牛乳", "卵"]);
  expect(focusedName()).toBe("牛乳");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("牛乳を3件中2番目に動かしました");
  // 動いた先に合わせて、使えるものが変わる
  await press("{Enter}");
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("上へ動かす"));
  await press("{End}{Enter}");
  expect(order()).toEqual(["パン", "卵", "牛乳"]);
  await userEvent.click(handle("牛乳"));
  await userEvent.click(page.getByRole("menuitem", { name: "いちばん上へ動かす" }));
  expect(order()).toEqual(["牛乳", "パン", "卵"]);
  expect(await violations(host)).toEqual([]);
});

test("Reorder: Alt と矢印で続けて動かせる。端で止まり、ただの矢印では動かない", async () => {
  await mount(<Shopping />);
  handleElement("牛乳").focus();
  await press("{Alt>}{ArrowDown}{ArrowDown}{ArrowDown}{/Alt}");
  expect(order()).toEqual(["パン", "卵", "牛乳"]);
  expect(focusedName()).toBe("牛乳");
  await press("{Alt>}{Shift>}{ArrowUp}{/Shift}{/Alt}");
  expect(order()).toEqual(["パン", "卵", "牛乳"]);
  await press("{Alt>}{ArrowUp}{/Alt}");
  expect(order()).toEqual(["パン", "牛乳", "卵"]);
});

test("Reorder: つまみを引いて動かす。引いた後にメニューは開かず、押せば開く", async () => {
  await mount(<Shopping />);
  await userEvent.dragAndDrop(handle("牛乳"), handle("卵"), {
    targetPosition: { x: 10, y: 30 },
  });
  expect(order()).toEqual(["パン", "卵", "牛乳"]);
  expect(document.querySelector(":popover-open[role=menu]")).toBeNull();
  await userEvent.click(handle("牛乳"));
  await expect.element(page.getByRole("menu", { name: "牛乳を動かす" })).toBeVisible();
});

test("Reorder: 引いている間は並べ替えず、入る隙間に線を出す。Esc で元へ戻り、外の Dialog は閉じない", async () => {
  await mount(
    <DialogTrigger>
      <Button>開く</Button>
      <Dialog title="買うもの">
        <Shopping />
      </Dialog>
    </DialogTrigger>,
  );
  await userEvent.click(page.getByRole("button", { name: "開く" }));
  await expect.element(page.getByRole("dialog")).toBeVisible();
  const root = get(HTMLElement, "smn-reorder");
  const item = itemOf("牛乳");
  const step = itemOf("パン").getBoundingClientRect().top - item.getBoundingClientRect().top;
  const fire = pointer("牛乳");
  fire("pointerdown", 0);
  fire("pointermove", 2);
  await frame();
  expect(item.hasAttribute("data-dragging")).toBe(false);
  fire("pointermove", step * 0.4);
  await vi.waitFor(() => expect(item.style.translate).toContain("px"));
  // まだ隣の中心を越えていないので、線は出さない
  expect(root.hasAttribute("data-dropping")).toBe(false);
  fire("pointermove", step * 1.2);
  await vi.waitFor(() => expect(root.hasAttribute("data-dropping")).toBe(true));
  expect(order()).toEqual(NAMES);
  await press("{Escape}");
  expect(item.hasAttribute("data-dragging")).toBe(false);
  expect(item.style.translate).toBe("");
  fire("pointerup", step * 1.2);
  expect(order()).toEqual(NAMES);
  await expect.element(page.getByRole("dialog")).toBeVisible();
});

test("Reorder: 一覧の外まで引いても、項目は一覧の中に留まる", async () => {
  await mount(<Shopping />);
  const item = itemOf("牛乳");
  const bottom = itemOf("卵").getBoundingClientRect().bottom;
  const fire = pointer("牛乳");
  fire("pointerdown", 0);
  fire("pointermove", 1000);
  await vi.waitFor(() =>
    expect(Math.abs(item.getBoundingClientRect().bottom - bottom)).toBeLessThan(1),
  );
  fire("pointercancel", 1000);
  expect(order()).toEqual(NAMES);
});

test("Reorder: 端まで引くと、一覧を送る", async () => {
  const names = Array.from({ length: 30 }, (_, index) => `品${index + 1}`);
  await mount(
    <div style={{ height: 200, overflow: "auto" }}>
      <Shopping names={names} />
    </div>,
  );
  const area = get(HTMLElement, "main > div");
  const fire = pointer("品1");
  const edge = area.getBoundingClientRect().bottom - itemOf("品1").getBoundingClientRect().top;
  fire("pointerdown", 0);
  fire("pointermove", edge - 24);
  await vi.waitFor(() => expect(area.scrollTop).toBeGreaterThan(200));
  // 送られても、指の下に付いてくる
  const item = itemOf("品1").getBoundingClientRect();
  expect(item.bottom).toBeLessThanOrEqual(area.getBoundingClientRect().bottom + item.height);
  expect(item.top).toBeGreaterThan(area.getBoundingClientRect().top);
  fire("pointerup", edge - 24);
  expect(order().indexOf("品1")).toBeGreaterThan(5);
});

test("Reorder: 一覧の終わりが見えていれば、端まで引いても送らない", async () => {
  await mount(
    <div style={{ minHeight: 4000 }}>
      <Shopping />
    </div>,
  );
  const fire = pointer("牛乳");
  const top = handleElement("牛乳").getBoundingClientRect().top;
  fire("pointerdown", 0);
  fire("pointermove", document.documentElement.clientHeight - top - 20);
  await vi.waitFor(() => expect(itemOf("牛乳").style.translate).toContain("px"));
  for (let count = 0; count < 5; count++) await frame();
  expect(document.scrollingElement?.scrollTop).toBe(0);
  fire("pointercancel", 0);
});

test("Reorder: 並べ替えても、ページは送られない", async () => {
  const names = Array.from({ length: 30 }, (_, index) => `品${index + 1}`);
  await mount(<Shopping names={names} />);
  const root = document.scrollingElement;
  root?.scrollTo({ top: itemOf("品3").getBoundingClientRect().top, behavior: "instant" });
  // 送り終えてから動かさないと、ブラウザが目印を選ばない
  await frame();
  const before = root?.scrollTop ?? 0;
  expect(before).toBeGreaterThan(0);
  const button = get(HTMLButtonElement, '[data-reorder="品3"]');
  button.focus({ preventScroll: true });
  await press("{Alt>}{ArrowDown}{/Alt}");
  await frame();
  expect(order().indexOf("品3")).toBe(3);
  expect(root?.scrollTop).toBe(before);
});

test("Reorder: 断られたら、場所も知らせも変わらない", async () => {
  await mount(<Shopping refuse />);
  handleElement("牛乳").focus();
  await press("{Alt>}{ArrowDown}{/Alt}");
  await new Promise((done) => setTimeout(done, 600));
  expect(order()).toEqual(NAMES);
  expect(document.querySelector("[role=status]")?.textContent).toBe("");
});

test("Reorder: GridList では、行にいるままでも動かせる。メニューの中の矢印で、行は移らない", async () => {
  function Files() {
    const [files, setFiles] = useState(NAMES);
    return (
      <Reorder onReorder={(from, to) => setFiles(moveItem(files, from, to))}>
        <GridList aria-label="買うもの" selection="multiple">
          {files.map((name) => (
            <GridListItem actions={<ReorderHandle label={name} />} key={name} value={name}>
              {name}
            </GridListItem>
          ))}
        </GridList>
      </Reorder>
    );
  }
  const host = await mount(<Files />);
  const row = () =>
    document.activeElement instanceof HTMLElement
      ? document.activeElement.dataset["value"]
      : undefined;
  await press("{Tab}{Alt>}{ArrowDown}{/Alt}");
  expect(order()).toEqual(["パン", "牛乳", "卵"]);
  expect(row()).toBe("牛乳");
  await press("{ArrowDown}");
  expect(row()).toBe("卵");
  await press("{ArrowRight}{Enter}");
  await expect.element(page.getByRole("menu", { name: "卵を動かす" })).toBeVisible();
  await press("{ArrowRight}{ArrowLeft}");
  expect(document.activeElement?.textContent).toBe("上へ動かす");
  await press("{Enter}");
  expect(order()).toEqual(["パン", "卵", "牛乳"]);
  expect(focusedName()).toBe("卵");
  // 行は選ばれていない
  expect(document.querySelector("[aria-selected=true]")).toBeNull();
  expect(await violations(host)).toEqual([]);
});

test("Reorder: 表の行を並べ替える。つまみのない行は、番号に数えるが動かせない", async () => {
  function Rows() {
    const [rows, setRows] = useState(["固定", ...NAMES]);
    return (
      <Reorder onReorder={(from, to) => setRows(moveItem(rows, from, to))}>
        <Table caption="買うもの">
          <thead>
            <tr>
              <th scope="col">品</th>
              <th scope="col">順番</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((name) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{name !== "固定" && <ReorderHandle label={name} />}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Reorder>
    );
  }
  const host = await mount(<Rows />);
  await userEvent.dragAndDrop(handle("卵"), handle("牛乳"), { targetPosition: { x: 10, y: 5 } });
  expect(order()).toEqual(["卵", "牛乳", "パン"]);
  expect(await violations(host)).toEqual([]);
});
