# GridList

ボタンやメニューを持つ行を並べる。行を選んだり、開いたりできる。

```tsx
<GridList aria-label="書類" onAction={open} onValueChange={setSelected} selection="multiple" value={selected}>
  <GridListItem actions={<Button onClick={remove}>消す</Button>} description="12 KB" value="a">
    見積書.pdf
  </GridListItem>
</GridList>
```

行を選ぶことも、開くこともないなら使わない。`List` の中にボタンを置けば足りる。矢印キーで移ることは見た目から分からないので、Tab で順に移れるほうが分かりやすい。

## 層

`ListBox` と同じ。`<smn-grid-list>` が、行の中へ入る移り方を足す。React なしでは、`role="row"` と `data-value` を持つ要素を置き、その中に `role="gridcell"` を置く。

## キーボード

| キー | 動き |
|---|---|
| Tab | 選んだ行か、最後にいた行に入る。次の Tab で外へ出る |
| ↑、↓、Home、End | 行を移る。行の中のボタンにいるときも、行へ戻って移る |
| →、← | 行の中のボタンへ入り、隣へ移る。右から左に書く向きでは逆 |
| Space | 選ぶ |
| Enter | `onAction` があれば呼ぶ。なければ選ぶ |

続けて選ぶ、すべて選ぶ、文字で移るのは、`ListBox` と同じ。

## 決めたこと

- 行を押すと選ぶ。行の中のボタンを押したときは選ばない
- 選ばない一覧では、行を押すと `onAction` を呼ぶ
- 行が消えたら、同じ場所に来た行へ移る。何もしないと、ページの先頭から読み直すことになる
- 行の名前は、行の文だけにする。中のボタンの名前を混ぜない
- 行から開いた `Menu` や `Popover` の中では、キーも押す操作も、行に届かせない。手前に出ていても、DOM では行の中にある

## 制約

- 並べ替えるなら [Reorder](./reorder.md) で包み、`actions` に `ReorderHandle` を置く
- 行の中に入力欄を置くと、その中では矢印キーが文字の間を移る。欄から出るには Esc ではなく Shift + Tab を使う
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [APG Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) の Layout Grids
- React Aria Components の `GridList`
- [WCAG 2.5.7 Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements)
