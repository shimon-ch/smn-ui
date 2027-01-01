import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import "./carousel.ts";
import "./column-resizer.ts";
import "./combobox.ts";
import "./date-field.ts";
import "./grid-list.ts";
import "./listbox.ts";
import "./menu.ts";
import "./menubar.ts";
import "./reorder.ts";
import "./tabs.ts";
import "./tag-group.ts";
import "./toast-region.ts";
import "./toolbar.ts";
import "./tree.ts";

afterEach(() => document.body.replaceChildren());

test("smn-tabs: React なしで使える。付け直しても1回だけ知らせ、断れば切り替わらない", async () => {
  document.body.innerHTML = `<smn-tabs>
    <div role="tablist" aria-label="予約">
      <button role="tab" value="a" aria-controls="pa">今日</button><button role="tab" value="b" aria-controls="pb">明日</button>
    </div>
    <div role="tabpanel" id="pa">面1</div><div role="tabpanel" id="pb">面2</div>
  </smn-tabs>`;
  const tabs = document.querySelector("smn-tabs");
  if (tabs) document.body.append(tabs);
  const seen = vi.fn<(event: Event) => void>((event) => event.preventDefault());
  tabs?.addEventListener("tabselect", seen);
  expect(document.querySelector("#pb")?.hasAttribute("hidden")).toBe(true);
  await userEvent.click(page.getByText("明日"));
  expect(seen).toHaveBeenCalledOnce();
  expect(document.querySelector("#pb")?.hasAttribute("hidden")).toBe(true);
});

test("smn-toolbar: 右から左に書く向きでは、左の矢印で進む", async () => {
  document.body.innerHTML = `<smn-toolbar dir="rtl" aria-label="操作"><button>1</button><button>2</button></smn-toolbar>`;
  document.querySelector("button")?.focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement?.textContent).toBe("2");
});

test("smn-menu: React なしで使える", async () => {
  document.body.innerHTML = `<button popovertarget="m">操作</button><smn-menu id="m" aria-label="操作"><button role="menuitem" tabindex="-1">変更</button></smn-menu>`;
  document.querySelector("button")?.focus();
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("変更"));
});

test("smn-menubar: React なしで使える", async () => {
  document.body.innerHTML = `<smn-menubar aria-label="編集">
    <button role="menuitem" popovertarget="m1">ファイル</button><smn-menu id="m1" aria-label="ファイル"><button role="menuitem" tabindex="-1">開く</button></smn-menu>
    <button role="menuitem">ヘルプ</button>
  </smn-menubar>`;
  document.querySelector("button")?.focus();
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("開く"));
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toBe("ヘルプ");
});

test("smn-combobox inline: 開いたままの一覧から選ぶと、知らせるだけで欄は変えない", async () => {
  document.body.innerHTML = `<smn-combobox inline>
    <input role="combobox" aria-label="操作" aria-controls="l" aria-expanded="true">
    <div data-list>
      <div role="listbox" id="l" aria-label="操作">
        <div role="option" id="a" data-value="add">予約を足す</div>
        <div role="option" id="b" data-value="print">予定を印刷する</div>
      </div>
    </div>
  </smn-combobox>`;
  const picked: string[] = [];
  document
    .querySelector<HTMLElement>("smn-combobox")
    ?.addEventListener("optionselect", (event) => picked.push(event.detail.value));
  await userEvent.fill(page.getByRole("combobox"), "印刷");
  await expect.element(page.getByRole("option", { name: "予約を足す" })).not.toBeInTheDocument();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(picked).toEqual(["print"]);
  await expect.element(page.getByRole("combobox")).toHaveValue("印刷");
});

test("smn-combobox: React なしで使える", async () => {
  document.body.innerHTML = `<smn-combobox><input role="combobox" aria-label="場所" aria-controls="l">
    <div popover="manual"><div role="listbox" id="l" aria-label="場所"><div role="option">店内</div><div role="option">神社</div></div></div>
  </smn-combobox>`;
  const input = document.querySelector("input");
  input?.focus();
  await userEvent.keyboard("{ArrowUp}{Enter}");
  expect(input?.value).toBe("神社");
  expect(input?.ariaExpanded).toBe("false");
});

test("smn-toast-region: 時間で閉じるように頼み、中にいる間は待つ", async () => {
  document.body.innerHTML = `<smn-toast-region><span role="status"></span><div popover="manual" role="region" aria-label="お知らせ">
    <div data-toast="1" data-duration="600"><span data-message>送りました</span><button data-close>閉じる</button></div>
  </div></smn-toast-region>`;
  const seen = vi.fn<() => void>();
  document.querySelector("smn-toast-region")?.addEventListener("toastclose", seen);
  document.querySelector("button")?.focus();
  await new Promise((resolve) => setTimeout(resolve, 1000));
  expect(seen).not.toHaveBeenCalled();
  document.querySelector("button")?.blur();
  await vi.waitFor(() => expect(seen).toHaveBeenCalledOnce(), { timeout: 2000 });
});

test("smn-carousel: 右から左に書く向きでも進む", async () => {
  document.body.innerHTML = `<smn-carousel dir="rtl" position-text="{index}/{count}"><button data-go="1">次</button><span data-position></span>
    <div data-track style="display:flex;overflow-x:auto;width:200px"><div style="flex:0 0 100%">1</div><div style="flex:0 0 100%">2</div></div></smn-carousel>`;
  document.querySelector("button")?.focus();
  await userEvent.keyboard("{Enter}");
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(document.querySelector("[data-position]")?.textContent).toBe("2/2");
});

test("smn-date-field: React なしで使える", async () => {
  document.body.innerHTML = `<form><smn-date-field invalid-text="直してください">
    <input data-part="year" aria-label="年"><input data-part="month" aria-label="月"><input data-part="day" aria-label="日">
    <input type="hidden" name="date"><div data-reading role="status"></div>
  </smn-date-field></form>`;
  const field = document.querySelector("smn-date-field");
  const seen = vi.fn<(event: Event) => void>();
  field?.addEventListener("datechange", seen);
  await userEvent.fill(page.getByLabelText("年"), "R9");
  await userEvent.fill(page.getByLabelText("月"), "2");
  await userEvent.fill(page.getByLabelText("日"), "31");
  document.querySelector<HTMLInputElement>("[data-part=day]")?.blur();
  expect(document.querySelector("[data-reading]")?.textContent).toBe("直してください");
  expect(seen).not.toHaveBeenCalled();
  await userEvent.fill(page.getByLabelText("日"), "28");
  expect(seen).toHaveBeenCalledOnce();
  expect(document.querySelector<HTMLInputElement>("[name=date]")?.value).toBe("2027-02-28");
});

const chosen = () =>
  [...document.querySelectorAll<HTMLElement>("[aria-selected=true]")].map(
    (item) => item.dataset["value"],
  );

test("smn-listbox: React なしで選べる。断れば選ばない", async () => {
  document.body.innerHTML = `<smn-listbox multiple aria-label="色">
    <div role="option" data-value="a">赤</div><div role="option" data-value="b">青</div>
  </smn-listbox>`;
  const list = document.querySelector("smn-listbox");
  await userEvent.keyboard("{Tab} {ArrowDown} ");
  expect(chosen()).toEqual(["a", "b"]);
  expect(list?.ariaMultiSelectable).toBe("true");
  list?.addEventListener("itemselect", (event) => event.preventDefault());
  await userEvent.click(page.getByText("赤"));
  expect(chosen()).toEqual(["a", "b"]);
});

test("smn-grid-list: 右から左に書く向きでは、左の矢印で行の中へ入る。欄の中では奪わない", async () => {
  document.body.innerHTML = `<smn-grid-list dir="rtl" aria-label="品">
    <div role="row" data-value="a"><div role="gridcell">本<input aria-label="数" value="12"><button>消す</button></div></div>
  </smn-grid-list>`;
  const label = () => document.activeElement?.ariaLabel ?? document.activeElement?.textContent;
  await userEvent.keyboard("{Tab}{ArrowLeft}");
  expect(label()).toBe("数");
  await userEvent.keyboard("{ArrowLeft}{ArrowRight}");
  expect(label()).toBe("数");
  document.querySelector("button")?.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(label()).toBe("数");
});

test("smn-tree: React なしで開け閉めする。右から左に書く向きでは、左で開く", async () => {
  document.body.innerHTML = `<smn-tree dir="rtl" aria-label="地域">
    <div role="treeitem" aria-level="1" aria-expanded="false" data-value="a">関東</div>
    <div data-tree-group hidden><div role="treeitem" aria-level="2" data-value="b">東京</div></div>
  </smn-tree>`;
  const seen = vi.fn<(event: CustomEvent) => void>();
  const tree = document.querySelector<HTMLElement>("smn-tree");
  tree?.addEventListener("treetoggle", seen);
  await userEvent.keyboard("{Tab}{ArrowLeft}{ArrowLeft}");
  expect(document.activeElement?.textContent).toBe("東京");
  expect(seen.mock.calls[0]?.[0].detail).toEqual({ value: "a", expanded: true });
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.element(page.getByText("東京")).not.toBeVisible();
  expect(seen).toHaveBeenCalledTimes(2);
});

test("smn-tag-group: 外そうとしたことを知らせ、消えたら隣へ移る", async () => {
  document.body.innerHTML = `<smn-tag-group role="group" aria-label="条件">
    <ul><li>東京<button data-remove value="a">外す a</button></li><li>大阪<button data-remove value="b">外す b</button></li></ul>
  </smn-tag-group>`;
  const group = document.querySelector<HTMLElement>("smn-tag-group");
  group?.addEventListener("tagremove", ({ detail }) => {
    document.querySelector(`[value=${detail.value}]`)?.closest("li")?.remove();
  });
  await userEvent.click(page.getByText("外す a"));
  await expect.poll(() => document.activeElement?.textContent).toBe("外す b");
});

test("smn-tree: 閉じた枝の中で選んでいた項目も、選び直すと外れる", async () => {
  document.body.innerHTML = `<smn-tree selectable aria-label="地域">
    <div role="treeitem" aria-level="1" aria-expanded="false" data-value="a">関東</div>
    <div data-tree-group hidden><div role="treeitem" aria-level="2" data-value="b" aria-selected="true">東京</div></div>
    <div role="treeitem" aria-level="1" data-value="c">大阪</div>
  </smn-tree>`;
  await userEvent.click(page.getByText("大阪"));
  expect(chosen()).toEqual(["c"]);
});

test("smn-combobox inline: 打った後で候補が入れ替わっても、Enter で最初の候補を選べる", async () => {
  document.body.innerHTML = `<smn-combobox inline nofilter>
    <input role="combobox" aria-label="品" aria-controls="l" aria-expanded="true">
    <div data-list><div role="listbox" id="l" aria-label="品"><div role="option" data-value="old">前の候補</div></div></div>
  </smn-combobox>`;
  const picked: string[] = [];
  const box = document.querySelector("smn-combobox");
  box?.addEventListener("optionselect", (event) => picked.push(event.detail.value));
  await userEvent.fill(page.getByRole("combobox"), "本");
  const next = document.createElement("div");
  next.role = "option";
  next.dataset["value"] = "new";
  next.textContent = "後の候補";
  document.querySelector("[role=listbox]")?.replaceChildren(next);
  await userEvent.keyboard("{Enter}");
  expect(picked).toEqual(["new"]);
});

test("smn-tabs: 面の中の操作が使えないときは、面そのものに Tab で止まる", async () => {
  document.body.innerHTML = `<smn-tabs>
    <div role="tablist" aria-label="予約"><button role="tab" value="a" aria-controls="pa">今日</button></div>
    <div role="tabpanel" id="pa">なし<button disabled>送る</button><span tabindex="-1">a</span></div>
  </smn-tabs>`;
  await userEvent.keyboard("{Tab}{Tab}");
  expect(document.activeElement?.id).toBe("pa");
});

test("文書を読み込んでいる途中でつながった要素は、中身を読み終わってから始める", async () => {
  const frame = document.createElement("iframe");
  const module = new URL("./combobox.ts", import.meta.url).href;
  frame.srcdoc = `<!doctype html><script type="module" src="${module}"></script>`;
  const loaded = new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
  document.body.append(frame);
  await loaded;
  // 開き直しても、登録した要素は残る。書き足す間は、解析の途中になる
  const doc = frame.contentDocument;
  if (!doc) throw new Error("iframe がない");
  doc.open();
  // oxlint-disable-next-line typescript/no-deprecated -- 解析の途中を作る方法が、ほかにない
  const write = (html: string) => doc.write(html);
  write(`<smn-combobox><input role="combobox" aria-label="場所" aria-controls="l">`);
  expect(doc.readyState).toBe("loading");
  write(
    `<div popover="manual"><div role="listbox" id="l"><div role="option">店内</div></div></div>`,
  );
  write("</smn-combobox>");
  doc.close();
  await vi.waitFor(() => expect(doc.querySelector("input")?.ariaExpanded).toBe("false"));
});

test("smn-reorder: React なしで使える。受けた側が後から並べ替えても、フォーカスを戻して知らせる", async () => {
  const row = (name: string) =>
    `<li><button data-reorder="${name}">${name}を動かす</button><button data-move="up">${name}を上へ</button></li>`;
  document.body.innerHTML = `<smn-reorder>
    <ul>${["A", "B", "C"].map(row).join("")}</ul>
    <span role="status" data-moved="{label} {position}/{count}"></span>
  </smn-reorder>`;
  const seen: number[][] = [];
  document
    .querySelector<HTMLElement>("smn-reorder")
    ?.addEventListener("reorder", ({ detail: { item, from, to } }) => {
      seen.push([from, to]);
      setTimeout(() =>
        item.parentElement?.insertBefore(item, item.parentElement.children[to] ?? null),
      );
    });
  expect(page.getByText("Aを上へ").element().ariaDisabled).toBe("true");
  document.querySelector<HTMLElement>("[data-move]")?.click();
  expect(seen).toEqual([]);
  page.getByText("Cを動かす").element().focus();
  await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
  await expect.element(page.getByRole("status")).toHaveTextContent("C 2/3");
  expect(seen).toEqual([[2, 1]]);
  expect(document.activeElement?.textContent).toBe("Cを動かす");
});

test("smn-reorder: 入れ子にしたときは、いちばん近いものだけが知らせる", async () => {
  document.body.innerHTML = `<smn-reorder id="outer"><ul>
    <li><button data-reorder="外">外</button><smn-reorder id="inner"><ul>
      <li><button data-reorder="A">A</button></li><li><button data-reorder="B">B</button></li>
    </ul></smn-reorder></li>
    <li><button data-reorder="外2">外2</button></li>
  </ul></smn-reorder>`;
  const seen: string[] = [];
  document.querySelector<HTMLElement>("#outer")?.addEventListener("reorder", ({ target }) => {
    if (target instanceof Element) seen.push(target.id);
  });
  page.getByText("A", { exact: true }).element().focus();
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
  expect(seen).toEqual(["inner"]);
});

test("smn-column-resizer: React なしで使える", async () => {
  document.body.innerHTML = `<table><thead><tr>
    <th>A <smn-column-resizer><button data-resize popovertarget="w">幅</button>
      <div popover id="w"><input type="range" min="40" max="400" step="10" aria-label="Aの幅"></div></smn-column-resizer></th>
    <th>B</th>
  </tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>`;
  const seen: (readonly number[])[] = [];
  document
    .querySelector("table")
    ?.addEventListener("columnresize", ({ detail }) => seen.push(detail.widths));
  await userEvent.click(page.getByText("幅", { exact: true }));
  await expect.element(page.getByRole("slider")).toHaveFocus();
  await userEvent.keyboard("{End}");
  await vi.waitFor(() => expect(seen.at(-1)?.[0]).toBe(400));
  expect(document.querySelector("th")?.getBoundingClientRect().width).toBeCloseTo(400, 0);
});
