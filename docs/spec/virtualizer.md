# Virtualizer

長い一覧のうち、見えていない項目を描かずに済ませる。

```tsx
<ListBox aria-label="駅">
  <Virtualizer itemSize={40}>
    {stations.map((station) => (
      <ListBoxOption key={station.id} value={station.id}>{station.name}</ListBoxOption>
    ))}
  </Virtualizer>
</ListBox>
```

## 層

CSS の `content-visibility: auto` を付けるだけ。React Aria の `Virtualizer` は、見えている項目だけを DOM に作る。ここでは、すべての項目を DOM に残す。

## 決めたこと

- **項目を DOM から消さない。** 消すと、ページ内検索で見つからず、読み上げで全体の数が分からず、キーボードで先の項目に移れなくなる。その埋め合わせに多くの処理が要る
- `itemSize` は、描く前の高さの見込み。1度描いた項目は、実際の高さをブラウザが覚える
- フォーカスした項目を、見えるところまで送る。Safari(WebKit で確かめた)は、描いていない項目にフォーカスしても送らない

## 制約

- **減るのは描く時間だけで、React が項目を作る時間は減らない。** ブラウザによって、効き目が違う。横に印、名前、補助の文がある行を足してから、次に描き終わるまでを測った(共用のクラウドの機械で4回、2027-01-01)

| | Chromium | WebKit | Firefox |
|---|---|---|---|
| 1,000行 | 約50 → 13ミリ秒 | 約65 → 50ミリ秒 | 約35 → 50ミリ秒 |
| 10,000行 | 約670 → 235ミリ秒 | 約690 → 440ミリ秒 | 約250 → 450ミリ秒 |

- Firefox では、最初に描くのがかえって遅くなった。数百行までなら付けない。1万行を超えるなら、この部品に頼らず、検索かページに分ける
- 項目の高さが大きくばらつくと、スクロールバーの長さが動く
- `Table` の行には付けられない。`content-visibility` は、表の行に効かない
- `content-visibility` は、2025-09-15 に Baseline になった。持たないブラウザでは、普通の一覧として描く

## 出典(2027-01-01 に確認)

- [CSS Containment の `content-visibility`](https://drafts.csswg.org/css-contain-2/#content-visibility)
- React Aria Components 1.23.0 の `Virtualizer`
- Modern Web Guidance の `defer-rendering-heavy-content`
