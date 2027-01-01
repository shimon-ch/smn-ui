# Skeleton

読み込む間、中身と同じ大きさの場所を空けておく。

```tsx
<Skeleton loading={rows === null} placeholder={<SkeletonText lines={3} />}>
  <BookingRows rows={rows} />
</Skeleton>
```

標準の要素と CSS だけで作る。読み込みの状態は、使う側が持つ。

## 読み上げ

- 読み込み中だけ「読み込んでいます」と1回伝える。文を入れる場所は先に置いておく。文と一緒に現れた場所は、読まれないことがあるため
- 初めから読み込み中で置いたときも、置いた後に書き直して伝える
- 読み込み中の部品をいくつも並べると、同じ文が並んだ数だけ読まれる。1つを残して `loadingText=""` にする
- 空けた場所は、読み上げからも操作からも外す(`aria-hidden`、`inert`)
- `aria-busy` は付けない。付いている間は中の変化を伝えなくてよいと決まっているので、「読み込んでいます」まで読まれないことがある

## 決めたこと

- 大きさは、出てくるものに合わせて使う側が組む。違うと、読み込み後に画面が動いて意味がない
- `SkeletonText` の行の高さは、周りの文字と同じになる
- 濃さだけをゆっくり変える。`prefers-reduced-motion` では止める

## 制約

- 1秒もかからない読み込みには使わない。ちらつくだけになる
- 終わったことは伝えない。必要なら、使う側が `role="status"` で伝える

## 出典(2027-01-01 に確認)

- `modern-web-guidance` の skeleton。本物の要素を隠して形を描くやり方が載っているが、ダミーの中身が要るので採らなかった
- `modern-web-guidance` の accessibility は、「読み込み中」を読み上げの場所に書くのは雑音になりやすいとする。WCAG 2.2 の 4.1.3 は待っている状態も知らせに含めるので、1回だけ伝える
- [Open UI の調査](https://open-ui.org/components/skeleton.research/)
- [WAI-ARIA の `aria-busy`](https://w3c.github.io/aria/#aria-busy)
