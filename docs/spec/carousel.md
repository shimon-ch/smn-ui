# Carousel

同じ種類のものを、横に送って1つずつ見せる。

```tsx
<Carousel aria-label="作例">
  <CarouselSlide label="七五三"><img alt="…" src="…" /></CarouselSlide>
  <CarouselSlide label="成人式"><img alt="…" src="…" /></CarouselSlide>
</Carousel>
```

見てほしいものを入れない。2枚目からは見落とされやすい。並べて見せられるなら、そのほうがよい。

React なしでは、`<smn-carousel position-text="{count}件中{index}件目">` の中に、`data-track` を付けた枠、`data-go="-1"` と `data-go="1"` のボタン、`data-position` の文字を置く。

## 層

送る動きと、きりのよい所で止まることは、標準のスクロールと CSS の scroll snap が持つ。`<smn-carousel>` は、ボタンで送ること、今の位置を書くことを持つ。JS が動く前も、指、ホイール、キーボードで送れる。

## 決めたこと

- **自動では動かさない。** 読んでいる途中で変わると、読み終えられない。止めるボタンも要らなくなる
- 位置は、点でなく「4件中2件目」と文字で書く。数が増えても押し間違えず、そのまま読み上げに使える
- ボタンは、枠の前に置く。読み上げでも、中身より先に見つかる
- 端では止まる。最初に戻すと、終わりが分からない
- 端のボタンは `aria-disabled` にする。`disabled` にすると、続けて押していた人のフォーカスが消える
- キーボードでボタンを押したときと、動きを減らす設定のときは、すぐに切り替える
- 部品の種類は `aria-roledescription` で「カルーセル」「スライド」と伝える。日本語でない画面では、同じ名前のプロパティで替える
- 隠れたスライドも読み上げに残す。中のリンクに Tab で移ると、そのスライドまで送られる

## 制約

- 1度に見えるのは1つ。隣を少し見せる形と、縦に送る形は、まだない
- 高さは、いちばん高いスライドに合わせる

## 出典(2027-01-01 に確認)

- [APG Carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/)
- Open UI には調査だけがあり、提案はない
- Modern Web Guidance の `carousel`。端をつなげることと点の印は、上の理由で採らなかった
