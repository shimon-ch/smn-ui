# Tabs

同じ場所に重ねた面を、1つずつ見せる。

```tsx
<Tabs defaultValue="today">
  <TabList aria-label="予約の一覧">
    <Tab value="today">今日</Tab>
    <Tab value="tomorrow">明日</Tab>
  </TabList>
  <TabPanel value="today">…</TabPanel>
  <TabPanel value="tomorrow">…</TabPanel>
</Tabs>
```

ページを移るものには使わない。リンクを並べ、今のページに `aria-current="page"` を付ける。読み物のページでも、面を縦に並べるか Disclosure で足りないかを先に考える。隠れた面は見落とされる。

React なしでは、次のように書く。

```html
<script type="module">import "@shimon-ch/smn-ui/elements/tabs";</script>
<smn-tabs>
  <div role="tablist" aria-label="予約の一覧">
    <button role="tab" value="today" aria-controls="p1" id="t1" aria-selected="true">今日</button>
    <button role="tab" value="tomorrow" aria-controls="p2" id="t2" aria-selected="false">明日</button>
  </div>
  <div role="tabpanel" id="p1" aria-labelledby="t1">…</div>
  <div role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>
</smn-tabs>
```

切り替える前に、取り消せる `tabselect` イベントを出す。`event.detail.value` に、移る先の値が入る。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 矢印キーの移動と、Tab で止まる場所を1つにする `rovingFocus` |
| `elements` | `<smn-tabs>`。選択、面の出し入れ、選んだ Tab を見える場所まで送ること |
| `react` | `id` の対応付け、サーバーで出す最初の属性、制御された値の受け渡し |

標準にはまだ同じ働きの要素がない。`focusgroup` 属性は Chrome と Edge の 150 以降だけにある(2027-01-01 に Modern Web Guidance の `tabs` で確認)。

## キーボード

| キー | 動き |
|---|---|
| Tab | 選んである Tab に入る。次の Tab で、面か、面の中の最初に移れるものへ出る |
| ←、→ | 隣へ移り、切り替える。端で回る。使えないものは飛ばす |
| Home、End | 端へ移り、切り替える |
| Enter、Space | `manual` のとき、切り替える |

## 決めたこと

- **矢印で移ると切り替わる。** 1つずつ押す手間がない。中身を後から取りに行くときは `manual` を付ける
- **隠れた面も、ページ内の検索で見つかるようにする。** `hidden="until-found"` を使い、見つかったらその面に切り替える。Safari では見つからない
- 面の中に移れるものがなければ、面そのものに止まる。キーボードだけで長い面を送れるようにするため
- 入りきらないときは横に送る。続きがある端を薄くする。折り返すと、並びと選んだ場所が分かりにくい
- 選んだものは、色に加えて下線で示す

## 制約

- `value` か `defaultValue` のどちらかが要る。書かないと、サーバーでどの面を出すか決められない
- JS が動く前は、最初の面だけが見える
- 縦に並べる形、閉じられる Tab、入りきらない分をまとめるメニューは、まだない
- 値を React が持つとき、切り替えを断ると、矢印で移った先と選んだものがずれる

## 出典(2027-01-01 に確認)

- [APG Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [Open UI Tabs](https://open-ui.org/components/tabs/)、[focusgroup](https://open-ui.org/components/scoped-focusgroup.explainer/)
- React Aria の `useTabPanel`
- デジタル庁デザインシステム React 版の `Tab`。情報を伝えるサイトでは ARIA の役割を使わない形を、業務の画面では矢印キーの形を使い分けている
- Modern Web Guidance の `tabs`
