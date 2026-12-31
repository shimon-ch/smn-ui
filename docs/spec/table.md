# Table、SortHeader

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

中身は標準の `<thead>`、`<tbody>`、`<tr>`、`<th>`、`<td>` を書く。行の並べ替えは、データを持つ使う側がする。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `scrollFocus`。はみ出したときだけ Tab で移れるようにすること |
| `react` | `caption` との対応付け、`aria-sort` |

## キーボード

| キー | 動き |
|---|---|
| Tab | 見出しのボタンへ移る。表がはみ出しているときは、表そのものにも移れる |
| ←、→ | 表に移っているときに、横へ送る(ブラウザの動き) |

## 決めたこと

- `caption` は型で必須にする。近くの見出しと同じなら `captionHidden` で見た目だけ隠す
- セルを矢印キーで移る表(`role="grid"`)にはしない。読むための表では、スクリーンリーダー自身の表の操作を妨げるため。行を選ぶなら、セルに `Checkbox` を置くか、`GridList` を使う
- 並べている列だけに `aria-sort` を付ける。ほかの列には付けない
- 狭い画面では横に送る。1行を1枚のカードに組み替える見せ方は持たない。列どうしを見比べられなくなるため
- 数の列は `data-align="end"` でそろえる

## 制約

- 列の幅の変更、列の固定、行の並べ替え(ドラッグ)はない
- 並べ替えた後の知らせはない。`aria-sort` の変化は、スクリーンリーダーによって読まれ方が違う(確かめていない)

## 出典(2027-01-01 に確認)

- [Open UI の Table 草案](https://open-ui.org/components/table/)。見た目の変種は、要る場面が出てから足す
- [APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)、[Sortable Table の例](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
- `modern-web-guidance` の responsive-table、sortable-table
- React Aria Components の `Table`
