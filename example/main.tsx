import { type ReactNode, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  Button,
  Disclosure,
  IconButton,
  Popover,
  PopoverTrigger,
  Select,
  Tooltip,
  TooltipTrigger,
} from "../src/index.ts";
import "../src/styles/index.css";
import "./example.css";

const Icon = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d={d} />
  </svg>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2>{title}</h2>
    {children}
  </section>
);

const LONG = "長い名前でも崩れないことを確かめるための、とても長い文です。".repeat(3);
const WORST =
  "https://example.com/reservations/2027/01/very-long-unbreakable-path-segment-0123456789";

function Page() {
  const [brand, setBrand] = useState("standard");
  const [scheme, setScheme] = useState("light dark");
  const [kind, setKind] = useState("");
  const [checked, setChecked] = useState(false);
  const worst = new URLSearchParams(location.search).has("worst");

  return (
    <div className="page" data-brand={brand} style={{ colorScheme: scheme }}>
      <main>
        <h1>smn-ui の見本</h1>
        <div className="settings">
          <Select label="見た目" onChange={(e) => setBrand(e.target.value)} value={brand}>
            <option value="standard">標準</option>
            <option value="green">上書きの例: 緑</option>
            <option value="ink">上書きの例: 墨</option>
          </Select>
          <Select label="配色" onChange={(e) => setScheme(e.target.value)} value={scheme}>
            <option value="light dark">端末に合わせる</option>
            <option value="light">明るい</option>
            <option value="dark">暗い</option>
          </Select>
        </div>

        <Section title="Button">
          <div className="line">
            <Button variant="main">{worst ? LONG : "登録する"}</Button>
            <Button>下書きに残す</Button>
            <Button variant="danger">予約を取り消す</Button>
            <Button variant="text">入力を消す</Button>
            <Button disabled>送信済み</Button>
          </div>
        </Section>

        <Section title="Tooltip">
          <p>乗せるか、Tab で移ると開きます。指では長押しです。</p>
          <div className="line">
            <IconButton label={worst ? LONG : "予約を追加"}>
              <Icon d="M12 5v14M5 12h14" />
            </IconButton>
            <IconButton label={worst ? WORST : "予約を検索"} variant="quiet">
              <Icon d="M20 20l-4-4M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14" />
            </IconButton>
            <TooltipTrigger>
              <Button>確認済みにする</Button>
              <Tooltip>お客様への連絡は届きません</Tooltip>
            </TooltipTrigger>
          </div>
        </Section>

        <Section title="Popover">
          <PopoverTrigger>
            <Button>予約を絞り込む</Button>
            <Popover aria-label="予約の絞り込み">
              <div className="stack">
                {worst && <p>{WORST}</p>}
                <Select label="撮影の種類">
                  <option>すべて</option>
                  <option>七五三</option>
                  <option>証明写真</option>
                </Select>
                <Select label="日にち">
                  <option>今日</option>
                  <option>明日</option>
                </Select>
              </div>
            </Popover>
          </PopoverTrigger>
        </Section>

        <Section title="Select">
          <div className="stack narrow">
            <Select
              description="当日に変えられます"
              error={checked && kind === "" ? "撮影の種類を選んでください" : undefined}
              label={worst ? LONG : "撮影の種類"}
              onChange={(e) => setKind(e.target.value)}
              required
              value={kind}
            >
              <option value="">選んでください</option>
              <option value="753">{worst ? LONG : "七五三"}</option>
              <option value="family">家族写真</option>
              <option disabled value="maternity">
                マタニティフォト(受付停止中)
              </option>
            </Select>
            <div>
              <Button onClick={() => setChecked(true)}>入力を確かめる</Button>
            </div>
            <Select disabled label="担当">
              <option>前の予約で決まっています</option>
            </Select>
          </div>
        </Section>

        <Section title="Accordion">
          <Accordion aria-label="よくある質問">
            <Disclosure summary={worst ? WORST : "当日の持ち物はありますか"}>
              <p>特にありません。衣装は貸し出します。</p>
            </Disclosure>
            <Disclosure summary="駐車場はありますか">
              <p>店の前に2台分あります。満車のときは、向かいの駐車場を使ってください。</p>
            </Disclosure>
            <Disclosure summary="予約はいつまで変えられますか">
              <p>前日の18時までは画面から変えられます。当日は電話でお知らせください。</p>
            </Disclosure>
          </Accordion>
        </Section>
      </main>
    </div>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  );
}
