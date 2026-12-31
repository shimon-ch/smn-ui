import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import "./carousel.ts";
import "./combobox.ts";
import "./date-field.ts";
import "./menu.ts";
import "./menubar.ts";
import "./tabs.ts";
import "./toast-region.ts";
import "./toolbar.ts";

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
