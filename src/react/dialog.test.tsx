import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, Dialog, DialogClose, DialogTrigger, TextField } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

const removed = vi.fn<() => void>();
beforeEach(() => removed.mockClear());
afterEach(unmount);

const dialog = () => get(HTMLDialogElement, "dialog");
const focused = () => document.activeElement?.textContent;

const confirm = (
  <DialogTrigger>
    <Button>予約を取り消す</Button>
    <Dialog
      actions={
        <>
          <DialogClose>取り消さない</DialogClose>
          <DialogClose onClick={removed} variant="danger">
            取り消す
          </DialogClose>
        </>
      }
      alert
      title="予約を取り消しますか"
    >
      <p>お客様への連絡は届きません。</p>
    </Dialog>
  </DialogTrigger>
);

test("キーボードで開くと安全なほうにフォーカスし、Esc で閉じて元へ戻る", async () => {
  await mount(confirm);
  get(HTMLButtonElement, "button").focus();
  await userEvent.keyboard("{Enter}");
  expect(dialog().matches(":modal")).toBe(true);
  expect(focused()).toBe("取り消さない");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(dialog().open).toBe(false));
  expect(focused()).toBe("予約を取り消す");
  expect(removed).not.toHaveBeenCalled();
});

test("題が名前に、確認の文が説明になる", async () => {
  await mount(confirm);
  await userEvent.click(page.getByText("予約を取り消す"));
  const box = page.getByRole("alertdialog", { name: "予約を取り消しますか" });
  await expect.element(box).toHaveAccessibleDescription("お客様への連絡は届きません。");
  expect(await violations(dialog())).toEqual([]);
});

test("操作のボタンは、処理してから閉じる", async () => {
  await mount(confirm);
  await userEvent.click(page.getByText("予約を取り消す"));
  await userEvent.click(page.getByText("取り消す", { exact: true }));
  expect(removed).toHaveBeenCalledOnce();
  await vi.waitFor(() => expect(dialog().open).toBe(false));
});

test("preventDefault を呼ぶと閉じない", async () => {
  await mount(
    <DialogTrigger>
      <Button>開く</Button>
      <Dialog
        actions={<DialogClose onClick={(event) => event.preventDefault()}>送る</DialogClose>}
        title="入力"
      >
        <TextField label="お名前" />
      </Dialog>
    </DialogTrigger>,
  );
  await userEvent.click(page.getByText("開く"));
  expect(document.activeElement?.tagName).toBe("INPUT");
  await userEvent.click(page.getByText("送る"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(dialog().open).toBe(true);
});

test("状態から開け閉めでき、何も書かなければ「閉じる」が出る", async () => {
  function Notice() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} type="button">
          知らせる
        </button>
        <output>{open ? "開" : "閉"}</output>
        <Dialog focusTitle onClose={() => setOpen(false)} open={open} title="お知らせ">
          <p>保守のため停止します。</p>
        </Dialog>
      </>
    );
  }
  await mount(<Notice />);
  for (let i = 0; i < 2; i++) {
    await userEvent.click(page.getByText("知らせる"));
    expect(dialog().matches(":modal")).toBe(true);
    expect(focused()).toBe("お知らせ");
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));
    await vi.waitFor(() => expect(get(HTMLElement, "output").textContent).toBe("閉"));
  }
});

test("文が長くても、頭から見える", async () => {
  await mount(
    <Dialog open title="利用規約">
      <p style={{ height: 3000 }}>第1条</p>
    </Dialog>,
  );
  expect(focused()).toBe("閉じる");
  expect(dialog().scrollHeight).toBeGreaterThan(dialog().clientHeight);
  expect(dialog().scrollTop).toBe(0);
});

test("はじめから開いた状態でも描画できる", async () => {
  await mount(
    <Dialog focusTitle open title="お知らせ">
      <p>保守のため停止します。</p>
    </Dialog>,
  );
  expect(dialog().matches(":modal")).toBe(true);
  expect(focused()).toBe("お知らせ");
});
