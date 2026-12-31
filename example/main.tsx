import { type ReactNode, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  Breadcrumb,
  BreadcrumbItem,
  Carousel,
  CarouselSlide,
  createToastQueue,
  NavigationBar,
  NavigationGroup,
  NavigationItem,
  ToastRegion,
  Button,
  Checkbox,
  Combobox,
  DateField,
  DatePicker,
  DateRangePicker,
  Dialog,
  DialogClose,
  DialogTrigger,
  Disclosure,
  FileField,
  FilterableSelect,
  IconButton,
  Menu,
  MenuBar,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  NumberField,
  Popover,
  PopoverTrigger,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Submenu,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextArea,
  TextField,
  TimeField,
  ToggleButton,
  Toolbar,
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
const STAFF = [
  ["takahashi", "高橋 結衣", "たかはし ゆい"],
  ["tanaka", "田中 健", "たなか けん"],
  ["sato", "佐藤 葵", "さとう あおい"],
  ["suzuki", "鈴木 蓮", "すずき れん"],
  ["ito", "伊藤 陽菜", "いとう ひな"],
  ["watanabe", "渡辺 大翔", "わたなべ ひろと"],
  ["yamamoto", "山本 さくら", "やまもと さくら"],
  ["nakamura", "中村 ジェシカ", "なかむら じぇしか"],
  ["kobayashi", "小林 悠真", "こばやし ゆうま"],
  ["kato", "加藤 凛", "かとう りん"],
].map(([value = "", label = "", reading = ""]) => ({ value, label, reading }));
const toasts = createToastQueue();
const WORKS = ["七五三", "成人式", "家族写真", "証明写真"];
const GUESTS = ["父", "母", "子ども"];
const WORST =
  "https://example.com/reservations/2027/01/very-long-unbreakable-path-segment-0123456789";

function Page() {
  const [brand, setBrand] = useState("standard");
  const [scheme, setScheme] = useState("light dark");
  const [kind, setKind] = useState("");
  const [checked, setChecked] = useState(false);
  const [kana, setKana] = useState("");
  const [people, setPeople] = useState<number | null>(2);
  const [slot, setSlot] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [guests, setGuests] = useState<readonly string[]>(["父"]);
  const failed = (bad: boolean, text: string) => (checked && bad ? text : undefined);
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

        <Section title="入力欄">
          <div className="stack narrow">
            <TextField autoComplete="name" label={worst ? LONG : "お名前"} />
            <TextField
              description="ひらがなで書いてください"
              error={failed(
                !/^[ぁ-ゖー\s]+$/.test(kana),
                worst ? LONG : "ひらがなで書いてください",
              )}
              label="ふりがな"
              onChange={(e) => setKana(e.target.value)}
              required
              value={kana}
            />
            <NumberField
              description="1名から12名まで。全角でも入ります"
              error={failed(
                people === null || people < 1 || people > 12,
                "1から12までの数を入れてください",
              )}
              label={worst ? WORST : "人数"}
              max={12}
              min={1}
              onValueChange={setPeople}
              required
              value={people}
            />
            <RadioGroup
              error={failed(slot === null, "時間帯を選んでください")}
              label={worst ? LONG : "時間帯"}
              onValueChange={setSlot}
              required
              value={slot}
            >
              <Radio value="am">{worst ? WORST : "午前"}</Radio>
              <Radio value="pm">午後</Radio>
              <Radio disabled value="night">
                夕方(満席)
              </Radio>
            </RadioGroup>
            <TextArea description="200文字まで" label="連絡したいこと" />
            <Checkbox
              checked={agreed}
              description="前日の18時を過ぎると、取り消しの料金がかかります"
              error={failed(!agreed, "同意してください")}
              onChange={(e) => setAgreed(e.target.checked)}
              required
            >
              {worst ? LONG : "取り消しの決まりに同意する"}
            </Checkbox>
            <div>
              <Button onClick={() => setChecked(true)} variant="main">
                予約の内容を確かめる
              </Button>
            </div>
          </div>
        </Section>

        <Section title="Checkbox、Switch、ToggleButton">
          <div className="narrow">
            <Checkbox
              checked={guests.length === GUESTS.length}
              indeterminate={guests.length > 0 && guests.length < GUESTS.length}
              onChange={(e) => setGuests(e.target.checked ? GUESTS : [])}
            >
              全員が来る
            </Checkbox>
            {GUESTS.map((guest) => (
              <Checkbox
                checked={guests.includes(guest)}
                key={guest}
                onChange={(e) =>
                  setGuests(
                    e.target.checked ? [...guests, guest] : guests.filter((g) => g !== guest),
                  )
                }
              >
                {guest}
              </Checkbox>
            ))}
            <Switch defaultChecked description="前日の18時に届きます">
              {worst ? WORST : "お知らせを送る"}
            </Switch>
            <Switch disabled>メールでも送る</Switch>
          </div>
          <div className="line">
            <ToggleButton defaultPressed>自分の担当だけ</ToggleButton>
            <ToggleButton>確認待ちだけ</ToggleButton>
          </div>
        </Section>

        <Section title="Dialog">
          <div className="line">
            <DialogTrigger>
              <Button variant="danger">この予約を取り消す</Button>
              <Dialog
                actions={
                  <>
                    <DialogClose>取り消さない</DialogClose>
                    <DialogClose variant="danger">取り消す</DialogClose>
                  </>
                }
                alert
                title={worst ? WORST : "予約を取り消しますか"}
              >
                <p>{worst ? LONG.repeat(12) : "お客様への連絡は届きません。"}</p>
              </Dialog>
            </DialogTrigger>
            <DialogTrigger>
              <Button>名前を変える</Button>
              <Dialog
                actions={
                  <>
                    <DialogClose>やめる</DialogClose>
                    <DialogClose variant="main">変える</DialogClose>
                  </>
                }
                title="予約の名前を変える"
              >
                <TextField defaultValue="高橋 結衣" label="お名前" />
              </Dialog>
            </DialogTrigger>
          </div>
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="today">
            <TabList aria-label="予約の一覧">
              <Tab value="today">今日</Tab>
              <Tab value="tomorrow">明日</Tab>
              <Tab value="wait">{worst ? LONG : "確認待ち"}</Tab>
              <Tab disabled value="past">
                過去
              </Tab>
              <Tab value="all">すべて</Tab>
            </TabList>
            <TabPanel value="today">10:00 高橋 結衣さん、七五三</TabPanel>
            <TabPanel value="tomorrow">予約はありません</TabPanel>
            <TabPanel value="wait">
              <Button>確認済みにする</Button>
            </TabPanel>
            <TabPanel value="past">なし</TabPanel>
            <TabPanel value="all">{worst ? WORST : "4件あります"}</TabPanel>
          </Tabs>
        </Section>

        <Section title="Toolbar、Menu">
          <div className="stack">
            <Toolbar aria-label="予約の操作">
              <IconButton label="予約を足す">
                <Icon d="M12 5v14M5 12h14" />
              </IconButton>
              <ToggleButton>確認待ちだけ</ToggleButton>
              <Button>印刷する</Button>
              <MenuTrigger>
                <Button>{worst ? LONG : "ほかの操作"}</Button>
                <Menu>
                  <MenuItem>{worst ? WORST : "内容を変更する"}</MenuItem>
                  <MenuItem disabled>控えを送る</MenuItem>
                  <Submenu label={worst ? LONG : "書き出す"}>
                    <MenuItem>{worst ? WORST : "PDF"}</MenuItem>
                    <MenuItem>CSV</MenuItem>
                    <Submenu label="画像">
                      <MenuItem>JPEG</MenuItem>
                      <MenuItem>PNG</MenuItem>
                    </Submenu>
                  </Submenu>
                  <MenuSeparator />
                  <MenuCheckboxItem defaultChecked>済んだ予約も出す</MenuCheckboxItem>
                  <MenuRadioGroup defaultValue="time" label="並び順">
                    <MenuRadioItem value="time">時刻</MenuRadioItem>
                    <MenuRadioItem value="name">名前</MenuRadioItem>
                  </MenuRadioGroup>
                  <MenuSeparator />
                  <MenuItem variant="danger">予約を取り消す</MenuItem>
                </Menu>
              </MenuTrigger>
            </Toolbar>
            <MenuBar aria-label="写真の編集">
              <Submenu label="ファイル">
                <MenuItem>開く</MenuItem>
                <Submenu label="書き出す">
                  <MenuItem>JPEG</MenuItem>
                  <MenuItem>PNG</MenuItem>
                </Submenu>
                <MenuSeparator />
                <MenuItem disabled>保存する</MenuItem>
              </Submenu>
              <Submenu label={worst ? LONG : "編集"}>
                <MenuItem>元に戻す</MenuItem>
                <MenuItem>やり直す</MenuItem>
              </Submenu>
              <Submenu label="表示">
                <MenuCheckboxItem defaultChecked>目盛り</MenuCheckboxItem>
                <MenuCheckboxItem>余白</MenuCheckboxItem>
              </Submenu>
            </MenuBar>
          </div>
        </Section>

        <Section title="NavigationBar、Breadcrumb">
          <div className="stack">
            <NavigationBar aria-label="メイン">
              <NavigationItem>
                <a aria-current="page" href="#today">
                  予約
                </a>
              </NavigationItem>
              <NavigationItem>
                <a href="#guests">{worst ? LONG : "お客様"}</a>
              </NavigationItem>
              <NavigationGroup label="設定">
                <NavigationItem>
                  <a href="#staff">{worst ? WORST : "担当"}</a>
                </NavigationItem>
                <NavigationItem>
                  <a href="#hours">営業時間</a>
                </NavigationItem>
              </NavigationGroup>
            </NavigationBar>
            <Breadcrumb>
              <BreadcrumbItem>
                <a href="#top">ホーム</a>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <a href="#list">{worst ? WORST : "予約の一覧"}</a>
              </BreadcrumbItem>
              <BreadcrumbItem current>{worst ? LONG : "高橋 結衣さんの予約"}</BreadcrumbItem>
            </Breadcrumb>
          </div>
        </Section>

        <Section title="Carousel">
          <Carousel aria-label="作例">
            {WORKS.map((work) => (
              <CarouselSlide className="work" key={work} label={work}>
                {worst ? LONG : work}
              </CarouselSlide>
            ))}
          </Carousel>
        </Section>

        <Section title="Toast">
          <div className="line">
            <Button
              onClick={() =>
                toasts.add({
                  message: worst ? LONG : "予約を取り消しました",
                  action: {
                    label: "元に戻す",
                    onClick: () => toasts.add({ message: "元に戻しました" }),
                  },
                })
              }
            >
              知らせを出す
            </Button>
            <Button
              onClick={() =>
                toasts.add({ message: worst ? WORST : "控えを送りました", duration: 6000 })
              }
            >
              6秒で閉じる知らせを出す
            </Button>
          </div>
        </Section>

        <Section title="Combobox、FilterableSelect">
          <div className="stack narrow">
            <FilterableSelect
              description="漢字でも、ふりがなでも探せます"
              label={worst ? LONG : "担当"}
              options={[
                ...STAFF,
                ...(worst
                  ? [
                      { value: "long", label: WORST },
                      { value: "l2", label: LONG },
                    ]
                  : []),
              ]}
              required
            />
            <Combobox
              label="撮影の場所"
              options={[
                { label: "店内", reading: "てんない" },
                { label: "神社", reading: "じんじゃ" },
                { label: "公園", reading: "こうえん" },
              ]}
            />
          </div>
        </Section>

        <Section title="DatePicker、DateField、DateRangePicker、TimeField">
          <div className="stack">
            <DatePicker
              description={worst ? LONG : "土曜日と日曜日は休みです"}
              isDateUnavailable={(date) => [0, 6].includes(new Date(date).getUTCDay())}
              label={worst ? LONG : "利用日"}
              name="date"
              required
            />
            <DateRangePicker
              defaultValue={{ start: "2027-01-12", end: "2027-01-15" }}
              label="滞在する日"
            />
            <DateField
              autoComplete="bday"
              description="例: 1990年4月10日。平成2年と打っても読み取ります"
              label="生年月日"
            />
            <TimeField label="開始時刻" />
          </div>
        </Section>

        <Section title="Slider、FileField">
          <div className="stack narrow">
            <Slider
              defaultValue={60}
              description="10分ずつ変えられます"
              formatValue={(value) => (worst ? `${value * 1e7}分` : `${value}分`)}
              label="撮影の長さ"
              max={120}
              min={10}
              step={10}
            />
            <Slider defaultValue={30} disabled label="明るさ" />
            <FileField
              accept="image/png,image/jpeg"
              description="JPEG か PNG。10枚まで"
              label={worst ? LONG : "参考の写真"}
              multiple
            />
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
      <ToastRegion queue={toasts} />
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
