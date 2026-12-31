# Card、CardLink

1つの話題のまとまり。

```tsx
<Card>
  <img alt="" height={400} src="/753.webp" width={600} />
  <Heading level={3}><CardLink href="/plans/753">七五三</CardLink></Heading>
  <Text muted size="small">60分、データ10枚</Text>
  <Button>候補に入れる</Button>
</Card>
```

標準の `<article>` と `<a>` を返すだけ。

## 決めたこと

- カード全体を `<a>` で包まない。中の文がすべてリンクの名前になり、読み上げが長くなるため。題の中の `CardLink` を、カードの大きさまで広げる
- 中のほかのボタンやリンクは、そのまま押せる。広げたリンクより手前に出す
- フォーカスの輪は、カードの外側に出す
- 最初の子に置いた画像は、縁まで広がる

## 制約

- `CardLink` は1枚に1つ。2つ置くと、後のものが全体を覆う
- `CardLink` を置くと、カードの中の文を選んで写せない
- 並んだカードの中の段をそろえる仕組み(`subgrid`)は持たない

## 出典(2027-01-01 に確認)

- `modern-web-guidance` の card
- [Open UI の調査](https://open-ui.org/components/card.research/)
