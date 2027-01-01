import { useState } from "react";
import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { Button, Checkbox, Form, TextField } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const said = () =>
  [...document.querySelectorAll("[role=status]")].map((status) => status.textContent);
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

function Zip({ initial }: { initial?: string }) {
  const [error, setError] = useState(initial);
  return (
    <>
      <TextField
        error={error}
        label="郵便番号"
        onBlur={(event) => setError(event.target.value === "" ? "7桁で入れてください" : undefined)}
      />
      <TextField label="住所" />
    </>
  );
}

test("欄を離れて出た誤りを、欄の名前に続けて読み上げ、しばらくして消す", async () => {
  const host = await mount(<Zip />);
  await userEvent.click(page.getByRole("textbox", { name: "郵便番号" }));
  await userEvent.click(page.getByRole("textbox", { name: "住所" }));
  await expect.poll(said).toEqual(["郵便番号 7桁で入れてください", ""]);
  await expect
    .element(page.getByRole("textbox", { name: "郵便番号" }))
    .toHaveAccessibleDescription("7桁で入れてください");
  expect(await violations(host)).toEqual([]);
  await expect.poll(said, { timeout: 7000 }).toEqual(["", ""]);
});

test("初めから出ている誤りと、直って消えた誤りは、読み上げない", async () => {
  await mount(<Zip initial="7桁で入れてください" />);
  const zip = page.getByRole("textbox", { name: "郵便番号" });
  await wait(700);
  expect(said()).toEqual(["", ""]);
  await userEvent.fill(zip, "1000001");
  await userEvent.click(page.getByRole("textbox", { name: "住所" }));
  await wait(700);
  expect(said()).toEqual(["", ""]);
});

function Sign() {
  const [failed, setFailed] = useState(false);
  const error = failed ? "入れてください" : undefined;
  return (
    <Form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setFailed(true);
      }}
    >
      <TextField error={error} label="お名前" />
      <Checkbox error={error}>同意する</Checkbox>
      <Button type="submit">送る</Button>
    </Form>
  );
}

test("送った後に誤りの欄へ移ったら、移った先で読まれるので、黙る", async () => {
  await mount(<Sign />);
  await userEvent.click(page.getByRole("button", { name: "送る" }));
  await expect.element(page.getByRole("textbox", { name: "お名前" })).toHaveFocus();
  await wait(900);
  expect(said()).toEqual(["", ""]);
});

test("誤りの欄にいたまま Enter で送ったら、その欄の誤りだけを読み上げる", async () => {
  await mount(<Sign />);
  await userEvent.click(page.getByRole("textbox", { name: "お名前" }));
  await userEvent.keyboard("{Enter}");
  await expect.poll(said).toEqual(["お名前 入れてください", ""]);
  await wait(300);
  expect(said()).toEqual(["お名前 入れてください", ""]);
  expect(document.activeElement).toBe(get(HTMLInputElement, "input[type=text]"));
});

test("読み上げた後すぐに直したら、前の誤りを残さない", async () => {
  await mount(<Zip />);
  await userEvent.click(page.getByRole("textbox", { name: "郵便番号" }));
  await userEvent.click(page.getByRole("textbox", { name: "住所" }));
  await expect.poll(said).toEqual(["郵便番号 7桁で入れてください", ""]);
  await userEvent.fill(page.getByRole("textbox", { name: "郵便番号" }), "1000001");
  await userEvent.click(page.getByRole("textbox", { name: "住所" }));
  await expect.poll(said, { timeout: 1000 }).toEqual(["", ""]);
});

function Agree() {
  const [error, setError] = useState<string>();
  return (
    <>
      <Checkbox error={error} required>
        利用規約に同意する
      </Checkbox>
      <Button onClick={() => setError("続けるには同意が要ります")}>確かめる</Button>
    </>
  );
}

test("Checkbox の誤りも、選ぶ文に続けて読み上げる", async () => {
  await mount(<Agree />);
  await userEvent.click(page.getByRole("button", { name: "確かめる" }));
  await expect.poll(said).toEqual(["利用規約に同意する 続けるには同意が要ります"]);
});
