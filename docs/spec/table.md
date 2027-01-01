# Table、SortHeader、ColumnHeader

行と列で読むもの。

```tsx
<Table caption="今日の予約">
  <thead>
    <tr>
      <SortHeader direction={direction} onSort={sort}>時刻</SortHeader>
      <th scope="col">お客様</th>
      <th data-align="end" scope="col">料金</th>
    </tr>
  </thead>
  <tbody>…</tbody>
</Table>
```

列の幅を変えられるようにするには、見出しに `resizable` を付ける。

```tsx
<Table caption="今日の予約" columnWidths={saved} onColumnResize={save}>
  <thead>
    <tr>
      <SortHeader direction={direction} onSort={sort} resizable>時刻</SortHeader>
      <ColumnHeader maxWidth={480} minWidth={120} resizable>お客様</ColumnHeader>
```

中身は標準の `<thead>`、`<tbody>`、`<tr>`、`<th>`、`<td>` を書く。行の並べ替えは、データを持つ使う側がする。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `scrollFocus`。はみ出したときだけ Tab で移れるようにすること。`columnSizer`。変える列だけが動くように、ほかの列を今の幅で止めること |
| `elements` | `<smn-column-resizer>`。つまみを引いた長さと、欄の値を、列の幅にすること |
| `react` | `caption` との対応付け、`aria-sort`、つまみと欄、覚えておいた幅を最初から出すこと |

## キーボード

| キー | 動き |
|---|---|
| Tab | 見出しのボタンへ移る。表がはみ出しているときは、表そのものにも移れる |
| ←、→ | 表に移っているときに、横へ送る(ブラウザの動き) |
| Enter、Space | 見出しの境目のつまみで、幅の欄を開く |
| ←、→、Home、End | 幅の欄で、狭く、広く、下限、上限(ブラウザの動き) |
| Esc | 幅の欄を閉じる。引いている途中なら、始める前の幅に戻す |

## 決めたこと

- `caption` は型で必須にする。近くの見出しと同じなら `captionHidden` で見た目だけ隠す
- セルを矢印キーで移る表(`role="grid"`)にはしない。読むための表では、スクリーンリーダー自身の表の操作を妨げるため。行を選ぶなら、セルに `Checkbox` を置くか、`GridList` を使う
- 並べている列だけに `aria-sort` を付ける。ほかの列には付けない
- 狭い画面では横に送る。1行を1枚のカードに組み替える見せ方は持たない。列どうしを見比べられなくなるため
- 数の列は `data-align="end"` でそろえる。「12,000円」の「円」だけが次の行に落ちないように、折り返さない。列の幅を決めた後は、はみ出さないように折り返す

- 列の幅は、見出しの境目のつまみを引くか、押して開く欄で変える。欄は標準の `<input type="range">` なので、引けない人も、キーボードやスクリーンリーダーの人も、線を押すか矢印キーで変えられる([WCAG 2.5.7](https://www.w3.org/TR/WCAG22/#dragging-movements))
- つまみに `role="separator"` は使わない。値を持つ境目は、[APG](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) に動く例がまだなく、押して使う方法も決まっていない。ボタンと `<input type="range">` なら、読まれ方が決まっている
- 変えた列だけが動く。ほかの列は今の幅で止まり、表の幅が変わる。隣の列から幅を取ると、1 つ直すたびに別の列が崩れる
- 幅を決めるまでは、中身に合わせた幅のまま。1 度変えると、`table-layout: fixed` になり、長い語も折り返す
- 幅の欄で変えている間は、開いた欄を動かさない。つまみと一緒に動くと、つかんでいるものが指から逃げる

## 制約

- 列の固定はない。行の並べ替えは [Reorder](./reorder.md) で包む
- 列の幅を変えられるのは、見出しが 1 行で、`colspan` がない表だけ
- `onColumnResize` は、変え終わったときに 1 度だけ呼ぶ。幅は画面の中の px なので、広さの違う画面で使い回すと合わないことがある
- 覚えておいた幅を消すには、`columnWidths` を外すだけでは足りない。`key` を変えて作り直す
- 幅のつまみが加わった見出しの読まれ方は、スクリーンリーダーで確かめていない。列の名前に混ざらないように `aria-labelledby` を付けたが、見出しの中身をそのまま読むものがあるかもしれない
- 並べ替えた後の知らせはない。`aria-sort` の変化は、スクリーンリーダーによって読まれ方が違う(確かめていない)

## 出典(2027-01-01 に確認)

- [Open UI の Table 草案](https://open-ui.org/components/table/)。見た目の変種は、要る場面が出てから足す
- [APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)、[Sortable Table の例](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
- `modern-web-guidance` の responsive-table、sortable-table
- React Aria Components の `Table`、`ColumnResizer`。見えない `<input type="range">` を使うところを採った。欄を見える形にしたのは、引けない人が押して変えられるようにするため
