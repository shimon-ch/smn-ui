import { useState } from "react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardLink,
  Dialog,
  DialogTrigger,
  Form,
  Group,
  Heading,
  Icon,
  Image,
  Keyboard,
  Label,
  Link,
  List,
  Meter,
  ProgressBar,
  ProgressList,
  Radio,
  RadioGroup,
  SearchField,
  Separator,
  Skeleton,
  SkeletonBlock,
  SkeletonText,
  SortHeader,
  Table,
  Tag,
  Text,
  TextField,
} from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

test("知らせの種類は、色だけでなく文でも伝える", async () => {
  await mount(<Alert title="予約できませんでした" tone="danger" />);
  await expect.element(page.getByRole("img", { name: "エラー" })).toBeVisible();
});

test("画像を読み込めないときは、名前の最初の1文字を出す。絵文字も途中で切らない", async () => {
  await mount(
    <>
      <Avatar name="高橋 結衣" src="data:image/png;base64,AAAA" />
      <Avatar name="👩‍👧‍👦家族" />
      <Avatar name="田中" src={PIXEL} />
    </>,
  );
  await vi.waitFor(() =>
    expect(page.getByRole("img", { name: "高橋 結衣" }).element().textContent).toBe("高"),
  );
  expect(page.getByRole("img", { name: "👩‍👧‍👦家族" }).element().textContent).toBe("👩‍👧‍👦");
  expect(page.getByRole("img", { name: "田中" }).element().querySelector("img")).not.toBeNull();
});

test("React が動き始める前に失敗した画像も、1文字に替える", async () => {
  await mount(<Avatar name="高橋 結衣" src="data:image/png;base64,AAAA" />, async () => {
    const image = get(HTMLImageElement, "img");
    await vi.waitFor(() => expect(image.complete).toBe(true));
    await new Promise((done) => setTimeout(done, 50));
  });
  await vi.waitFor(() => expect(get(HTMLElement, ".smn-avatar").textContent).toBe("高"));
});

test("カードは、どこを押しても移る。中のほかの操作は、そのまま押せる", async () => {
  const linked = vi.fn<() => void>();
  const added = vi.fn<() => void>();
  await mount(
    <Card>
      <Button onClick={added}>印を付ける</Button>
      <Heading level={2}>
        <CardLink
          href="#family"
          onClick={(event) => {
            event.preventDefault();
            linked();
          }}
        >
          家族写真
        </CardLink>
      </Heading>
      <Text>60分</Text>
      <Button onClick={added}>候補に入れる</Button>
    </Card>,
  );
  await userEvent.click(page.getByText("60分"), { force: true });
  expect(linked).toHaveBeenCalledOnce();
  await userEvent.click(page.getByText("印を付ける"));
  await userEvent.click(page.getByText("候補に入れる"));
  expect(added).toHaveBeenCalledTimes(2);
  expect(linked).toHaveBeenCalledOnce();
});

test("新しいタブで開くリンクは、名前で知らせる", async () => {
  await mount(
    <Link href="https://example.com" target="_blank">
      利用規約
    </Link>,
  );
  await expect
    .element(page.getByRole("link", { name: "利用規約(新しいタブで開く)" }))
    .toBeVisible();
});

test("読み込む間だけ中身を隠し、読み込み中と伝える", async () => {
  function Rows() {
    const [loading, setLoading] = useState(false);
    return (
      <>
        <button onClick={() => setLoading(!loading)} type="button">
          切り替える
        </button>
        <Skeleton
          loading={loading}
          placeholder={
            <>
              <SkeletonText lines={3} />
              <SkeletonBlock style={{ height: 40 }} />
            </>
          }
        >
          <p>予約 3件</p>
        </Skeleton>
      </>
    );
  }
  await mount(<Rows />);
  const status = get(HTMLElement, "[role=status]");
  expect(status.textContent).toBe("");
  await userEvent.click(page.getByRole("button"));
  await expect.element(page.getByText("予約 3件")).not.toBeInTheDocument();
  await expect.poll(() => status.textContent).toBe("読み込んでいます");
  expect(status.isConnected).toBe(true);
  await userEvent.click(page.getByRole("button"));
  await expect.element(page.getByText("予約 3件")).toBeVisible();
  expect(status.textContent).toBe("");
});

test("初めから読み込み中でも、置いた後に書いて伝える。終わるまで残す", async () => {
  const written: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const { target } of records) {
      if (target instanceof Element && target.role === "status") written.push(target.textContent);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  await mount(<Skeleton loading placeholder={<SkeletonText />} />);
  const status = get(HTMLElement, "[role=status]");
  await expect.poll(() => written.at(-1)).toBe("読み込んでいます");
  expect(written).toContain("");
  await new Promise((done) => setTimeout(done, 5400));
  expect(status.textContent).toBe("読み込んでいます");
  observer.disconnect();
});

test("見える割合と、読み上げる値をそろえる", async () => {
  await mount(
    <>
      <ProgressBar label="写真を送る" value={30} />
      <ProgressBar label="準備" />
      <Meter label="今日の枠" max={8} value={4} valueText="8枠中4枠" />
    </>,
  );
  const bar = page.getByRole("progressbar", { name: "写真を送る" }).element();
  expect(bar.closest(".smn-gauge")?.textContent).toContain("30%");
  expect(get(HTMLProgressElement, "progress:indeterminate").labels[0]?.textContent).toBe("準備");
  expect(
    page.getByRole("meter", { name: "今日の枠" }).element().getAttribute("aria-valuetext"),
  ).toBe("8枠中4枠");
});

test("段階は、番号の見た目だけでなく文でも伝える", async () => {
  await mount(
    <ProgressList
      aria-label="予約の手順"
      current="who"
      steps={[
        { value: "when", label: "日にち" },
        { value: "who", label: "お客様" },
        { value: "check", label: "確認" },
      ]}
    />,
  );
  const items = [...document.querySelectorAll("li")];
  expect(items.map((item) => item.textContent)).toEqual([
    "1日にち、完了",
    "2お客様、現在",
    "3確認、未完了",
  ]);
  expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([null, "step", null]);
});

test("検索の文は、Esc でもボタンでも消え、フォーカスは欄に残る", async () => {
  const changed = vi.fn<(value: string) => void>();
  function Find() {
    const [text, setText] = useState("");
    return (
      <SearchField
        label="お客様を探す"
        onChange={(event) => {
          changed(event.target.value);
          setText(event.target.value);
        }}
        value={text}
      />
    );
  }
  await mount(<Find />);
  const input = get(HTMLInputElement, "input");
  const clear = get(HTMLElement, "[data-clear]");
  expect(getComputedStyle(clear).visibility).toBe("hidden");
  await userEvent.fill(input, "高橋");
  await userEvent.click(page.getByRole("button", { name: "入力を消す" }));
  expect(changed).toHaveBeenLastCalledWith("");
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  await userEvent.fill(input, "田中");
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", isComposing: true, bubbles: true }),
  );
  expect(input.value).toBe("田中");
  await userEvent.keyboard("{Escape}");
  expect(input.value).toBe("");
});

test("ダイアログの中では、1回目の Esc は検索の文だけを消す", async () => {
  await mount(
    <DialogTrigger>
      <Button>開く</Button>
      <Dialog title="探す">
        <SearchField label="お客様" />
      </Dialog>
    </DialogTrigger>,
  );
  await userEvent.click(page.getByRole("button", { name: "開く" }));
  const dialog = get(HTMLDialogElement, "dialog");
  await userEvent.fill(get(HTMLInputElement, "input"), "高橋");
  await userEvent.keyboard("{Escape}");
  expect(get(HTMLInputElement, "input").value).toBe("");
  expect(dialog.open).toBe(true);
  await userEvent.keyboard("{Escape}");
  expect(dialog.open).toBe(false);
});

function Sign({ wait = 0 }: { wait?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();
        if (wait === 0) setFailed(true);
        else setTimeout(() => setFailed(true), wait);
      }}
    >
      <TextField label="お名前" />
      <RadioGroup error={failed ? "選んでください" : undefined} label="時間帯" name="slot">
        <Radio value="am">午前</Radio>
        <Radio value="pm">午後</Radio>
      </RadioGroup>
      <TextField error={failed ? "入れてください" : undefined} label="電話" />
      <Button type="submit">送る</Button>
    </Form>
  );
}

test("送って誤りが出たら、最初の誤りの欄へ移る。もう一度送っても移る", async () => {
  await mount(<Sign />);
  const send = page.getByRole("button", { name: "送る" });
  await userEvent.click(send);
  const first = get(HTMLInputElement, "[value=am]");
  await vi.waitFor(() => expect(document.activeElement).toBe(first));
  await userEvent.click(send);
  await vi.waitFor(() => expect(document.activeElement).toBe(first));
});

test("サーバーの返事が遅れても移る。待つ間に打ち始めたら、動かさない", async () => {
  await mount(<Sign wait={200} />);
  await userEvent.click(page.getByRole("button", { name: "送る" }));
  await vi.waitFor(() => expect(document.activeElement).toBe(get(HTMLInputElement, "[value=am]")));
  await mount(<Sign wait={300} />);
  await userEvent.click(page.getByRole("button", { name: "送る" }));
  const name = get(HTMLInputElement, "input");
  await userEvent.type(name, "a");
  await expect.element(page.getByText("入れてください")).toBeVisible();
  await new Promise((done) => setTimeout(done, 50));
  expect(document.activeElement).toBe(name);
});

function Bookings({ width }: { width: number }) {
  const [direction, setDirection] = useState<"ascending" | "descending">();
  return (
    <div style={{ width }}>
      <Table caption="今日の予約" stickyHeader>
        <thead>
          <tr>
            <SortHeader direction={direction} onSort={setDirection}>
              時刻
            </SortHeader>
            <th scope="col">お客様</th>
            <th data-align="end" scope="col">
              料金
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>10:00</td>
            <th scope="row">高橋 結衣</th>
            <td data-align="end">12,000円</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}

test("狭い表でも、数と単位を分けて折り返さない", async () => {
  await mount(<Bookings width={150} />);
  const price = document.createRange();
  price.selectNodeContents(get(HTMLElement, "td[data-align=end]"));
  expect(price.getClientRects()).toHaveLength(1);
});

test("列の見出しを押すと、次の向きを渡す", async () => {
  await mount(<Bookings width={600} />);
  const header = page.getByRole("columnheader", { name: "時刻" });
  await expect.element(header).not.toHaveAttribute("aria-sort");
  await userEvent.click(page.getByRole("button", { name: "時刻" }));
  await expect.element(header).toHaveAttribute("aria-sort", "ascending");
  await userEvent.click(page.getByRole("button", { name: "時刻" }));
  await expect.element(header).toHaveAttribute("aria-sort", "descending");
});

test("表がはみ出したときだけ、Tab で移れる", async () => {
  await mount(<Bookings width={600} />);
  const scroll = get(HTMLElement, ".smn-table-scroll");
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  expect(scroll.hasAttribute("tabindex")).toBe(false);
  if (scroll.parentElement) scroll.parentElement.style.width = "120px";
  await vi.waitFor(() => expect(scroll.tabIndex).toBe(0));
  if (scroll.parentElement) scroll.parentElement.style.width = "600px";
  await vi.waitFor(() => expect(scroll.hasAttribute("tabindex")).toBe(false));
});

test("axe で違反がない", async () => {
  const main = await mount(
    <>
      <Heading level={1}>予約</Heading>
      <Text muted size="small">
        今日の分
      </Text>
      <Link href="#a">一覧へ</Link>
      <Keyboard>Ctrl</Keyboard>
      <Separator />
      <Group aria-label="操作">
        <Button>写す</Button>
        <Separator orientation="vertical" />
        <Button>消す</Button>
      </Group>
      <List marker="none">
        <li>七五三</li>
      </List>
      <List ordered>
        <li>日にちを選ぶ</li>
      </List>
      <Alert title="お知らせ">休みです</Alert>
      <Alert tone="success">送りました</Alert>
      <Alert tone="warning">残り1枠です</Alert>
      <Alert tone="danger">送れませんでした</Alert>
      <Badge>3件</Badge>
      <Badge tone="info">新着</Badge>
      <Badge tone="success">確認済み</Badge>
      <Badge tone="warning">確認待ち</Badge>
      <Badge tone="danger">取り消し</Badge>
      <Tag>家族写真</Tag>
      <Avatar name="高橋" />
      <Avatar decorative name="高橋" size="small" />
      <Icon label="あり">
        <path d="M5 13l4 4L19 7" />
      </Icon>
      <Card>
        <Image alt="作例" height={1} src={PIXEL} width={1} />
        <Heading level={2}>
          <CardLink href="#b">家族写真</CardLink>
        </Heading>
      </Card>
      <Skeleton loading placeholder={<SkeletonText />} />
      <ProgressBar label="送る" value={3} />
      <Meter label="枠" value={3} />
      <ProgressList aria-label="手順" current="a" steps={[{ value: "a", label: "日にち" }]} />
      <Bookings width={150} />
      <Form>
        <SearchField defaultValue="高橋" label="探す" />
        <Label htmlFor="own" required>
          自前の欄
        </Label>
        <input id="own" />
      </Form>
    </>,
  );
  expect(await violations(main)).toEqual([]);
});

test("Tag は文の中に置ける。一覧の札の形が混ざらない", async () => {
  await mount(
    <Text>
      種類は<Tag>七五三</Tag>です
    </Text>,
  );
  expect(getComputedStyle(get(HTMLElement, ".smn-tag")).display).toBe("inline-block");
});

test("Skeleton: 読み込み中の知らせを、読まなくてよい場所に入れない", async () => {
  await mount(
    <Skeleton loading placeholder={<SkeletonText />}>
      中身
    </Skeleton>,
  );
  const status = get(HTMLElement, "[role=status]");
  await expect.poll(() => status.textContent).toBe("読み込んでいます");
  expect(status.closest("[aria-busy=true]")).toBeNull();
});

test("Meter: 塗りが、溝の下の端まで届く", async () => {
  await mount(<Meter label="今日の枠" value={100} />);
  const meter = get(HTMLMeterElement, "meter");
  meter.style.setProperty("--smn-color-accent", "#ff0000");
  const picture = document.createElement("img");
  const base64 = await page.screenshot({ element: meter, save: false });
  picture.src = `data:image/png;base64,${base64}`;
  await picture.decode();
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("canvas が使えない");
  [canvas.width, canvas.height] = [picture.width, picture.height];
  pen.drawImage(picture, 0, 0);
  for (const y of [0.25, 0.75]) {
    const at = [canvas.width / 2, canvas.height * y].map(Math.floor);
    expect([...pen.getImageData(at[0] ?? 0, at[1] ?? 0, 1, 1).data]).toEqual([255, 0, 0, 255]);
  }
});
