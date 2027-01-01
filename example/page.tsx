import { type ReactNode, useState } from "react";
import {
  Accordion,
  Autocomplete,
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatchPicker,
  ColorWheel,
  DropZone,
  Sheet,
  Virtualizer,
  Wizard,
  WizardNext,
  WizardPanel,
  WizardPrevious,
  GridList,
  GridListItem,
  ListBox,
  ListBoxGroup,
  ListBoxOption,
  NavigationTree,
  NavigationTreeGroup,
  NavigationTreeItem,
  TagGroup,
  TokenField,
  ToggleButtonGroup,
  ToggleOption,
  Tree,
  TreeItem,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardLink,
  Carousel,
  CarouselSlide,
  Checkbox,
  CheckboxGroup,
  Combobox,
  createToastQueue,
  DateField,
  DatePicker,
  DateRangePicker,
  Dialog,
  DialogClose,
  DialogTrigger,
  Disclosure,
  FileField,
  FilterableSelect,
  Form,
  Group,
  Heading,
  IconButton,
  Keyboard,
  Link,
  List,
  Menu,
  MenuBar,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Meter,
  NavigationBar,
  NavigationGroup,
  NavigationItem,
  NumberField,
  Popover,
  PopoverClose,
  PopoverTrigger,
  PreviewTrigger,
  ProgressBar,
  ProgressList,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  Separator,
  Skeleton,
  SkeletonBlock,
  SkeletonText,
  RangeSlider,
  Slider,
  SortHeader,
  Submenu,
  Switch,
  Tab,
  type SortDirection,
  Table,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  Text,
  TextArea,
  TextField,
  TimeField,
  ToastRegion,
  ToggleButton,
  Toolbar,
  Tooltip,
  TooltipTrigger,
  ColumnHeader,
  Reorder,
  ReorderHandle,
  moveItem,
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

function Loading() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="stack">
      <Group aria-label="読み込みの見本">
        <Button onClick={() => setLoading(!loading)}>読み込み中を切り替える</Button>
      </Group>
      <Skeleton
        loading={loading}
        placeholder={
          <div className="person">
            <SkeletonBlock style={{ width: 40, height: 40, borderRadius: "50%" }} />
            <SkeletonText lines={2} />
          </div>
        }
      >
        <div className="person">
          <Avatar decorative name="高橋 結衣" />
          <div>
            高橋 結衣
            <br />
            七五三、4名
          </div>
        </div>
      </Skeleton>
    </div>
  );
}

function SignUp() {
  const [failed, setFailed] = useState(false);
  return (
    <Form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setFailed(new FormData(event.currentTarget).get("tel") === "");
      }}
    >
      <SearchField label="お客様を探す" />
      <TextField
        error={failed ? "電話番号を入れてください" : undefined}
        label="電話番号"
        name="tel"
        required
        type="tel"
      />
      <Button type="submit" variant="main">
        送る
      </Button>
    </Form>
  );
}

const BOOKINGS = [
  { time: "10:00", name: "高橋 結衣", kind: "七五三", price: 33_000 },
  { time: "11:30", name: "田中 健", kind: "証明写真", price: 4_400 },
  { time: "14:00", name: "佐藤 葵", kind: "家族写真", price: 22_000 },
];

function Bookings({ worst }: { worst: boolean }) {
  const [sort, setSort] = useState<{ key: "time" | "price"; direction: SortDirection }>({
    key: "time",
    direction: "ascending",
  });
  const rows = BOOKINGS.toSorted((a, b) => {
    const order = a[sort.key] < b[sort.key] ? -1 : 1;
    return sort.direction === "ascending" ? order : -order;
  });
  const header = (key: "time" | "price") => ({
    direction: sort.key === key ? sort.direction : undefined,
    onSort: (direction: SortDirection) => setSort({ key, direction }),
  });
  return (
    <Table caption="今日の予約">
      <thead>
        <tr>
          <SortHeader resizable {...header("time")}>
            時刻
          </SortHeader>
          <ColumnHeader resizable>お客様</ColumnHeader>
          <ColumnHeader resizable>撮影</ColumnHeader>
          <SortHeader data-align="end" resizable {...header("price")}>
            料金
          </SortHeader>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ time, name, kind, price }) => (
          <tr key={time}>
            <td>{time}</td>
            <th scope="row">{worst ? LONG : name}</th>
            <td>{kind}</td>
            <td data-align="end">{price.toLocaleString("ja-JP")}円</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

const NUMBERS = Array.from({ length: 3000 }, (_, index) => `${index + 1}番`);
const FILES = [
  { name: "見積書.pdf", note: "12 KB、12月3日" },
  { name: "請求書.pdf", note: "18 KB、12月10日" },
  { name: "納品書.pdf", note: "9 KB、12月24日" },
];

function Lists({ worst }: { worst: boolean }) {
  const [files, setFiles] = useState(FILES);
  return (
    <div className="stack">
      <div className="cards">
        <ListBox aria-label="撮影の種類" defaultValue="753" selection="single">
          <ListBoxGroup label="記念日">
            <ListBoxOption value="753">{worst ? LONG : "七五三"}</ListBoxOption>
            <ListBoxOption description="前撮りもできます" value="adult">
              成人式
            </ListBoxOption>
          </ListBoxGroup>
          <ListBoxGroup label="そのほか">
            <ListBoxOption value="family">家族写真</ListBoxOption>
            <ListBoxOption disabled value="id">
              証明写真(受付を終えました)
            </ListBoxOption>
          </ListBoxGroup>
        </ListBox>
        <Tree
          aria-label="店の場所"
          defaultExpanded={["kanto", "tokyo"]}
          defaultValue="shibuya"
          selection="single"
        >
          <TreeItem label={worst ? LONG : "関東"} value="kanto">
            <TreeItem label="東京" value="tokyo">
              <TreeItem label={worst ? WORST : "渋谷"} value="shibuya" />
              <TreeItem disabled label="上野(休業中)" value="ueno" />
            </TreeItem>
          </TreeItem>
          <TreeItem label="関西" value="kansai">
            <TreeItem label="大阪" value="osaka" />
          </TreeItem>
        </Tree>
      </div>
      <GridList aria-label="書類" defaultValue={["請求書.pdf"]} selection="multiple">
        {files.map(({ name, note }) => (
          <GridListItem
            actions={
              <Button
                onClick={() => setFiles(files.filter((file) => file.name !== name))}
                variant="text"
              >
                消す
              </Button>
            }
            description={note}
            key={name}
            value={name}
          >
            {worst ? WORST : name}
          </GridListItem>
        ))}
      </GridList>
    </div>
  );
}

const PLAN = [
  { name: "着付け", minutes: 30 },
  { name: "スタジオで撮る", minutes: 40 },
  { name: "庭で撮る", minutes: 20 },
  { name: "写真を選ぶ", minutes: 45 },
];

function Plan({ worst }: { worst: boolean }) {
  const [steps, setSteps] = useState(PLAN);
  return (
    <div className="stack">
      <Reorder onReorder={(from, to) => setSteps(moveItem(steps, from, to))}>
        <Table caption="当日の流れ">
          <thead>
            <tr>
              <th scope="col">すること</th>
              <th data-align="end" scope="col">
                時間
              </th>
              <th scope="col">順番</th>
            </tr>
          </thead>
          <tbody>
            {steps.map(({ name, minutes }) => (
              <tr key={name}>
                <th scope="row">{worst ? LONG : name}</th>
                <td data-align="end">{minutes}分</td>
                <td>
                  <ReorderHandle label={worst ? LONG : name} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Reorder>
      <Reorder onReorder={(from, to) => setSteps(moveItem(steps, from, to))}>
        <List marker="none">
          {steps.map(({ name }) => (
            <li className="plan" key={name}>
              <ReorderHandle label={name} />
              {worst ? WORST : name}
            </li>
          ))}
        </List>
      </Reorder>
    </div>
  );
}

function Tags({ worst }: { worst: boolean }) {
  const [items, setItems] = useState(["東京", worst ? LONG : "駅から5分", "ペット可"]);
  return (
    <div className="stack">
      <TagGroup
        aria-label="絞り込み"
        items={items.map((label) => ({ value: label, label }))}
        onRemove={(value) => setItems(items.filter((item) => item !== value))}
      />
      <TokenField
        defaultValue={["経理", worst ? WORST : "至急"]}
        description="Enter か「、」で1つずつ決まります"
        label="タグ"
      />
      <div className="cards">
        <ToggleButtonGroup aria-label="表示" defaultValue="week">
          <ToggleOption value="day">日</ToggleOption>
          <ToggleOption value="week">{worst ? LONG : "週"}</ToggleOption>
          <ToggleOption value="month">月</ToggleOption>
          <ToggleOption disabled value="year">
            年
          </ToggleOption>
        </ToggleButtonGroup>
        <ToggleButtonGroup aria-label="書式" defaultValue={["bold"]} multiple>
          <ToggleOption value="bold">太字</ToggleOption>
          <ToggleOption value="line">下線</ToggleOption>
        </ToggleButtonGroup>
      </div>
    </div>
  );
}

/** 部品の見本。ほかのサイトにも、このまま置ける。`worst` は、長い値で崩れないかを見るときに使う */
export function Example({ worst = false }: { worst?: boolean }) {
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

        <Section title="Popover、PreviewTrigger">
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
                <PopoverClose>閉じる</PopoverClose>
              </div>
            </Popover>
          </PopoverTrigger>
          <PreviewTrigger>
            <p>
              担当は
              <Link href="#top">佐藤 美咲</Link>
              です。
            </p>
            <Popover aria-label="佐藤 美咲さんのこと">
              <Text>{worst ? LONG : "撮影8年。七五三と成人式を多く撮っています。"}</Text>
              <Link href="#top">撮った写真</Link>
            </Popover>
          </PreviewTrigger>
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
            <CheckboxGroup
              description="いくつでも選べます"
              error={worst ? WORST : undefined}
              label={worst ? LONG : "連絡の方法"}
              required
            >
              <Checkbox value="mail">{worst ? WORST : "メール"}</Checkbox>
              <Checkbox description="平日の10時から18時" value="tel">
                電話
              </Checkbox>
            </CheckboxGroup>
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

        <Section title="Alert、Badge、Tag、Avatar">
          <div className="stack">
            <Alert title={worst ? LONG : "1月13日は臨時休業です"}>
              {worst ? WORST : "予約のある方には、こちらから連絡します。"}
            </Alert>
            <Alert tone="success">控えを送りました</Alert>
            <Alert title="残り1枠です" tone="warning">
              お早めに予約してください。
            </Alert>
            <Alert title="予約できませんでした" tone="danger">
              通信が切れました。もう一度送ってください。
            </Alert>
            <div className="line">
              <Badge>{worst ? LONG : "3件"}</Badge>
              <Badge tone="info">新着</Badge>
              <Badge tone="success">確認済み</Badge>
              <Badge tone="warning">確認待ち</Badge>
              <Badge tone="danger">取り消し</Badge>
              <Tag>{worst ? WORST : "家族写真"}</Tag>
              <Tag>3歳</Tag>
            </div>
            <div className="line">
              <Avatar name="高橋 結衣" size="small" />
              <Avatar name="田中 健" />
              <Avatar name="Jessica" />
              <Avatar name="佐藤 葵" size="large" src="/none.png" />
            </div>
          </div>
        </Section>

        <Section title="Card、Text、Heading、Link、List">
          <div className="cards">
            {WORKS.slice(0, 3).map((work, index) => (
              <Card key={work}>
                <svg aria-hidden="true" className="photo" viewBox="0 0 3 2" />
                <Heading level={3}>
                  <CardLink href="#top">{worst ? LONG : work}</CardLink>
                </Heading>
                <Text muted size="small">
                  {worst ? WORST : "60分、データ10枚"}
                </Text>
                {index === 0 && <Button>候補に入れる</Button>}
              </Card>
            ))}
          </div>
          <div className="stack after">
            <Text>
              前日の18時まで、無料で取り消せます。くわしくは
              <Link href="https://example.com" target="_blank">
                利用規約
              </Link>
              をご覧ください。<Keyboard>Ctrl</Keyboard> と <Keyboard>K</Keyboard> で検索できます。
            </Text>
            <Separator />
            <List>
              <li>{worst ? LONG : "着物を2着まで選べます"}</li>
              <li>着付けは30分かかります</li>
            </List>
            <List ordered>
              <li>日にちを選ぶ</li>
              <li>お客様の名前を入れる</li>
            </List>
          </div>
        </Section>

        <Section title="Table">
          <Bookings worst={worst} />
        </Section>

        <Section title="ProgressBar、Meter、ProgressList、Skeleton">
          <div className="stack">
            <ProgressBar label={worst ? LONG : "写真を送る"} value={42} />
            <ProgressBar label="準備しています" />
            <Meter high={80} label="今日の枠" low={50} max={100} optimum={0} value={88} />
            <Meter label="保存した写真" max={8} value={3} valueText="8枚中3枚" />
            <ProgressList
              aria-label="予約の手順"
              current="who"
              steps={[
                { value: "when", label: worst ? LONG : "日にち" },
                { value: "who", label: "お客様" },
                { value: "check", label: "確認" },
              ]}
            />
            <Loading />
          </div>
        </Section>

        <Section title="Form、SearchField">
          <SignUp />
        </Section>

        <Section title="ListBox、GridList、Tree">
          <Lists worst={worst} />
        </Section>

        <Section title="Reorder">
          <Plan worst={worst} />
        </Section>

        <Section title="TagGroup、TokenField、ToggleButtonGroup">
          <Tags worst={worst} />
        </Section>

        <Section title="NavigationTree">
          <NavigationTree aria-label="説明書">
            <NavigationTreeItem>
              <a href="#start">{worst ? LONG : "はじめに"}</a>
            </NavigationTreeItem>
            <NavigationTreeGroup defaultOpen label={worst ? LONG : "部品"}>
              <NavigationTreeItem>
                <a aria-current="page" href="#button">
                  Button
                </a>
              </NavigationTreeItem>
              <NavigationTreeGroup label="欄">
                <NavigationTreeItem>
                  <a href="#text-field">TextField</a>
                </NavigationTreeItem>
              </NavigationTreeGroup>
            </NavigationTreeGroup>
          </NavigationTree>
        </Section>

        <Section title="Sheet、DropZone">
          <div className="stack">
            <div className="line">
              {(["bottom", "end", "start"] as const).map((placement) => (
                <DialogTrigger key={placement}>
                  <Button>{{ bottom: "下から", end: "右から", start: "左から" }[placement]}</Button>
                  <Sheet placement={placement} title={worst ? LONG : "絞り込み"}>
                    <RadioGroup label="駅からの距離" name={`walk-${placement}`}>
                      <Radio value="5">5分以内</Radio>
                      <Radio value="10">10分以内</Radio>
                    </RadioGroup>
                    {worst && <p>{LONG.repeat(12)}</p>}
                  </Sheet>
                </DialogTrigger>
              ))}
            </div>
            <DropZone accept="image/*" label={worst ? LONG : "参考の写真"} multiple />
          </div>
        </Section>

        <Section title="Autocomplete">
          <Autocomplete
            label="操作を探す"
            onSelect={(value) =>
              toasts.add({ message: `「${value}」を選びました`, duration: 6000 })
            }
            options={[
              { value: "new", label: worst ? LONG : "予約を足す", reading: "よやくをたす" },
              {
                value: "print",
                label: "予定を印刷する",
                reading: "よていをいんさつする",
                description: worst ? WORST : "今日の分だけ",
              },
              { value: "delete", label: "予約を消す", reading: "よやくをけす", disabled: true },
            ]}
          />
        </Section>

        <Section title="Wizard">
          <Wizard
            aria-label="予約の手順"
            steps={[
              { value: "date", label: worst ? LONG : "日にち" },
              { value: "guest", label: "お客様" },
              { value: "check", label: "確認" },
            ]}
          >
            <WizardPanel value="date">
              <TextField label="希望の日" required />
              <WizardNext />
            </WizardPanel>
            <WizardPanel value="guest">
              <TextField autoComplete="name" label="お名前" required />
              <div className="line">
                <WizardPrevious />
                <WizardNext />
              </div>
            </WizardPanel>
            <WizardPanel onSubmit={(event) => event.preventDefault()} value="check">
              <Text>この内容で予約します。</Text>
              <div className="line">
                <WizardPrevious />
                <WizardNext>予約する</WizardNext>
              </div>
            </WizardPanel>
          </Wizard>
        </Section>

        <Section title="ColorPicker">
          <div className="cards">
            <ColorPicker aria-label="背景の色" defaultValue="#1f62d0">
              <ColorArea />
              <ColorSlider channel="hue" />
              <ColorSlider channel="alpha" />
              <ColorField />
              <ColorSwatchPicker
                aria-label="よく使う色"
                options={["#1f62d0", "#c62828", "#1b7a3d", "#8a5300", "#ffffff", "#1c1d1f"].map(
                  (value) => ({ value }),
                )}
              />
            </ColorPicker>
            <ColorPicker aria-label="印の色" defaultValue="#c62828">
              <ColorWheel />
              <ColorSlider channel="saturation" />
              <ColorSlider channel="brightness" />
              <ColorField />
            </ColorPicker>
            <TextField defaultValue="#1f62d0" label="標準の色の欄" type="color" />
          </div>
        </Section>

        <Section title="Virtualizer">
          <ListBox aria-label="番号" selection="single">
            <Virtualizer itemSize={40}>
              {NUMBERS.map((number) => (
                <ListBoxOption key={number} value={number}>
                  {number}
                </ListBoxOption>
              ))}
            </Virtualizer>
          </ListBox>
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
            <RangeSlider
              defaultValue={[10000, 30000]}
              formatValue={(value) => `${value.toLocaleString("ja-JP")}円`}
              label="予算"
              max={50000}
              step={1000}
            />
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
