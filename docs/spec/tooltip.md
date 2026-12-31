# Tooltip

ボタンに乗ったとき、フォーカスしたときに、短い補足を出す。

```tsx
<TooltipTrigger>
  <Button>確認済みにする</Button>
  <Tooltip>お客様への連絡は届きません</Tooltip>
</TooltipTrigger>
```

絵だけのボタンは [IconButton](./button.md) を使う。名前が、そのまま Tooltip に出る。

## 層

| 層 | 受け持つこと |
|---|---|
| 標準 | `popover="hint"`、`interestfor`、CSS の位置合わせ |
| `aria/interest` | `interestfor` を持たないブラウザで、開け閉めを補う。持つブラウザでは何もしない。監視は文書に1つだけ置き、使う部品がなくなったら止める |
| `elements/tooltip` | `<smn-tooltip>`。つながっている間、`aria/interest` を動かす |
| React | `id` の対応付けと、最初の属性 |

属性を書き換えないので、hydration を待たずに始めてよい。

## 操作

| 操作 | 結果 |
|---|---|
| 乗せる | 0.25 秒後に開く。1つ開いている間は、隣はすぐ開く |
| 離れる | 0.15 秒後に閉じる。Tooltip の上に移ったときは閉じない |
| Tab で移る | 0.25 秒後に開く |
| Esc | すぐ閉じる。フォーカスは動かない。ダイアログの中でも、ダイアログは閉じない |
| 長押し(指) | ボタンで開く。指を離しても、ボタンは押されない |

時間は、Chromium が `interest-delay` の `normal` に使う値に合わせた。

## 読み上げ

`aria-describedby` で、名前の後に読まれる説明として伝える。説明を読まない設定の人もいるので、**読めないと困ることを入れない**。

## 制約

- リンクの長押しでは開かない。OS のメニューを取り上げないため
- JavaScript が動く前は開かない(`interestfor` を持つブラウザでは開く)
- 位置合わせを持たないブラウザでは、画面の下端に出る
- `interestfor` の全部は補わない。`interest` イベントと、`interest-delay` の指定は扱わない

## 参照と違うところ

- React Aria は、押すと閉じ、離れた後も 0.5 秒残す。ここでは、標準になる側(`interestfor`)の振る舞いを取った
- React Aria は `aria-describedby` を開いている間だけ付ける。ここでは常に付け、開く前でも読めるようにした

## 出典(2027-01-01 に確認)

- [Open UI Interest Invokers](https://open-ui.org/components/interest-invokers.explainer/)(340ac5b)
- [APG Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)(作業中で、合意はまだない)
- `react-aria` 3.54.0、`react-stately` 3.52.0 の `useTooltipTrigger`、`useTooltipTriggerState`
- Modern Web Guidance の `tooltip`: `interestfor` は Chrome と Edge の 149 以降だけ
