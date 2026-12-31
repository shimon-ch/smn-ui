# Toolbar

同じものに働く操作をまとめ、Tab で止まる場所を1つにする。

```tsx
<Toolbar aria-label="予約の操作">
  <div aria-label="状態" role="group">
    <ToggleButton>確認待ちだけ</ToggleButton>
  </div>
  <IconButton label="印刷する">…</IconButton>
</Toolbar>
```

操作が2つか3つなら使わない。矢印キーで移ることは見た目から分からないので、Tab で順に移れるほうが分かりやすい。

## 層

`aria` の `rovingFocus` を、`<smn-toolbar>` が使う。React は、名前と役割を出力する。React なしでは `<smn-toolbar aria-label="…">` の中にボタンを置く。

## キーボード

| キー | 動き |
|---|---|
| Tab | 最後にいたものに入り、次の Tab で外へ出る |
| ←、→ | 隣へ移る。端で止まる |
| Home、End | 端へ移る |

入力欄とつまみの上では、矢印キーはその欄が使う。代わりに Tab と Shift + Tab で隣へ移れる(`focusgroup` の提案と同じ)。

## 決めたこと

- `disabled` のものは飛ばす。あることを伝えたいものは `aria-disabled` を使う
- 中のボタンが開く Popover、Menu、Dialog の中身は、別の場所として扱う
- 入りきらないときは折り返す

## 制約

- JS が動くまでは、Tab で1つずつ止まる
- 縦に並べる形と、入りきらない分をまとめるメニューは、まだない
- `RadioGroup` は入れない。どちらも矢印キーを使う。1つだけ選ぶ操作は、`ToggleButton` を並べて React で1つに保つ

## 出典(2027-01-01 に確認)

- [APG Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
- [Open UI Toolbar](https://open-ui.org/components/toolbar.explainer/)、[focusgroup](https://open-ui.org/components/scoped-focusgroup.explainer/)
- React Aria の `useToolbar`、Modern Web Guidance の `toolbar`
