# Reorder、ReorderHandle

一覧か表の行を、人が並べ替える。

```tsx
<Reorder onReorder={(from, to) => setSteps(moveItem(steps, from, to))}>
  <List marker="none">
    {steps.map(({ id, name }) => (
      <li key={id}>
        <ReorderHandle label={name} />
        {name}
      </li>
    ))}
  </List>
</Reorder>
```

`List` のほか、`Table` の行、`GridList` の行(`actions` に `ReorderHandle` を置く)でも使える。入れ子にした一覧では、それぞれの段を `Reorder` で包む。

## 動かす方法

同じつまみ 1 つで、3 通りに動かせる。どれか 1 つしか使えない人がいるため。

| 方法 | 使う人 |
|---|---|
| つまみを引く | マウス、指、ペン |
| つまみを押し、開いたメニューから「上へ」「下へ」「いちばん上へ」「いちばん下へ」を選ぶ | 引けない人、スクリーンリーダー、音声で操作する人 |
| つまみか `GridList` の行にいるときに、Alt + ↑、Alt + ↓ | キーボードで続けて動かす人 |

[WCAG 2.5.7](https://www.w3.org/TR/WCAG22/#dragging-movements) は、引かずに、1 本の指で押すだけでもできることを求めている。キーボードで動かせるだけでは足りない。だから、つまみはメニューを開くボタンでもある。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `dragHandle`。押すこともできるつまみを引く。`reorderDrag`。行を指に付け、行き先を決め、端で送る。`moveItem`。配列の 1 つを動かした写しを返す |
| `elements` | `<smn-reorder>`。頼まれた行き先を `reorder` で知らせ、並べ替わった後にフォーカスを戻し、動いた先を読み上げる |
| `react` | つまみとメニュー、`onReorder` |

行を動かすのは、データを持つ使う側。要素は、行の場所を変えない。

React なしでは、`<li>`、`<tr>`、`role="row"`、`role="listitem"` のどれかの中に、`data-reorder="行の名前"` のつまみと、`data-move="up"` のボタンを置く。

```js
reorder.addEventListener("reorder", ({ detail: { item, from, to } }) => { /* 行を動かす */ });
```

## キーボード

| キー | 動き |
|---|---|
| Alt + ↑、Alt + ↓ | 1 つ上、1 つ下へ動かす。フォーカスは動いた行に残る |
| Enter、Space、↓ | つまみで、メニューを開く |
| Esc | 引いている途中なら、やめて元へ戻す。外側の Dialog は閉じない |

ただの矢印キーでは動かさない。スクリーンリーダーが、読み進めるのに使うため。Alt と矢印は、[APG の並べ替えられる一覧の例](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/)と同じ。

## 読み上げられ方

- つまみは「着付けを動かす、ボタン、メニュー」のように読まれる。行の名前を `label` で必ず渡す
- 動いた後に「着付けを4件中2番目に動かしました」と知らせる。フォーカスを戻したときの読み上げに消されないように、0.5 秒待つ
- 文はすべて `Reorder` の `handleText`、`upText`、`downText`、`firstText`、`lastText`、`movedText` で差し替えられる

## 決めたこと

- 引いている間、ほかの行は動かさず、入る隙間に線を出す。行が次々に動くと、今どこに入るのかを目で追えない。高さの違う行が混ざると、入れ替わるたびに行き先も変わる
- 引いている行の、進む側の端が隣の行の中心を越えたら、その先に入る。つかんだ場所によって、上と下で要る長さが変わらないようにするため
- 引いている行は、一覧の外へ出さない。離れた所へ落とせるように見えず、送れる長さも伸びない
- 放した後に 0.2 秒で落ち着かせ、どこへ入ったかを見せる。キーボードとメニューで動かしたときは動かさない。`prefers-reduced-motion` では、どれも動かさない
- 端の行では、それ以上進めない項目を `aria-disabled` にする。消すと、続けて押している人が居場所を失う
- 4px 動くまでは、押したとみなす。引いた後は、メニューを開かない

## 制約

- 縦に 1 列に並んだものだけを扱う。横に並べたものと、折り返すものは扱えない
- 一覧から別の一覧へは動かせない。行の上に落とすこと、いくつもまとめて動かすこと、ほかのアプリへ渡すこともできない
- `ListBox` と `Tree` では使えない。項目の中にボタンを置けないため。`GridList` を使う
- `onReorder` の中で、その場で並べ替える。サーバーの返事を待ってから並べ替えると、放した行がいったん元へ戻る。フォーカスと知らせは、後から並べ替えても働く
- 行の `key` に番号を使わない。使うと、行ではなく中身が入れ替わり、フォーカスが元の場所に残る
- 番号は、絞り込んだ後の、画面に出ている行で数える
- Alt + 矢印が使えることは、見た目からは分からない。`aria-keyshortcuts` でだけ伝える
- スクリーンリーダー、実物の指、本物の Safari では、まだ確かめていない。指の動きは、Chromium で作った入力で確かめた

## 対応ブラウザ

使っている機能は Baseline の Widely available に入っている。`overflow-anchor` だけは Newly available(2026-09-14)で、ないブラウザには、止めたい動きそのものがない。`web-features` 3.51.0 で 2027-01-01 に確認。

## 出典(2027-01-01 に確認)

- [WCAG 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
- APG の [Rearrangeable Listbox の例](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/)
- React Aria の `useDragAndDrop`、`ListDropTargetDelegate`、`DragManager`。つまみ、行の間の線、Esc でやめることを採った。キーボードで置き場所を Tab で選ぶ形は採らず、1 つずつ動かす形にした
- `modern-web-guidance` の drag-and-drop、dynamic-sort
- Open UI とデジタル庁デザインシステムには、並べ替えの部品は見つからなかった(リポジトリの検索)
