# Popover、PreviewTrigger

ボタンで開く、ページを止めない重ね表示。リンクに乗ったときに、先のことを少し見せることもできる。

```tsx
<PopoverTrigger>
  <Button>予約を絞り込む</Button>
  <Popover aria-label="予約の絞り込み">
    …
    <PopoverClose>閉じる</PopoverClose>
  </Popover>
</PopoverTrigger>

<PreviewTrigger>
  <Link href="/people/3">佐藤 美咲</Link>
  <Popover aria-label="佐藤 美咲さんのこと">…</Popover>
</PreviewTrigger>
```

応答するまで先へ進めない場面には使わない。それは Dialog で作る。

## 層

`PopoverTrigger` は、標準の `popover="auto"` と `popovertarget` だけで足りる。JavaScript は持たない。`PreviewTrigger` は `popover="hint"` と `interestfor` を使い、持たないブラウザでは `aria/interest` が補う([Tooltip](./tooltip.md) と同じ)。React は `id` を対応付け、名前(`aria-label` か `aria-labelledby`)を型で必須にする。

中に置いた `Button` は、外の開閉に結び付かない。

## 操作

| 操作 | 結果 |
|---|---|
| ボタンを押す、Enter、Space | 開く。もう一度で閉じる |
| Tab | 開いたあと、中の最初の部品へ移る |
| Esc | 閉じて、ボタンへ戻る |
| 外側を押す | 閉じる |

開いただけでは、フォーカスは動かない。`PopoverClose` は、押すと閉じて、開いたボタンへ戻る。

### PreviewTrigger

| 操作 | 結果 |
|---|---|
| 乗せる、Tab で移る | 0.25 秒後に開く |
| 離れる | 0.15 秒後に閉じる。中へ移ったときは閉じない |
| 開いている間の Tab | 中のリンクやボタンへ移る |
| Esc | 閉じる。中にいたら、リンクへ戻る |
| 押す | リンクの先へ移る。見せることに、押す操作は使わない |

**指では開かない。** リンクの長押しは、OS のメニューが使う。だから、見せるのは先のページにもあることだけにする。ここにしかない操作を置かない。

文章の途中のリンクに付けるときは、段落ごと `PreviewTrigger` で囲み、`Popover` を段落の後ろに置く。`Popover` は `<div>` なので、`<p>` の中に入れると HTML として誤りになり、サーバーで描いたときに壊れる。

```tsx
<PreviewTrigger>
  <p>担当は<Link href="/people/3">佐藤 美咲</Link>です。</p>
  <Popover aria-label="佐藤 美咲さんのこと">…</Popover>
</PreviewTrigger>
```

スクリーンリーダーには `aria-details` で「詳しいことがある」と伝える。中身は自動では読まれない。短い補足を読ませるなら Tooltip を使う。

## 制約

- `PreviewTrigger` は、JavaScript が動く前は開かない(`interestfor` を持つブラウザでは開く)
- `aria-details` の読まれ方は、スクリーンリーダーで差がある。実物では確かめていない
- 位置合わせを持たないブラウザでは、画面の中央に出る
- 閉じるときの動きは、対応したブラウザだけで付く

## 出典(2027-01-01 に確認)

- [HTML の popover](https://html.spec.whatwg.org/multipage/popover.html)、[Open UI Popover](https://open-ui.org/components/popover.research.explainer/)
- vhtml の `popover/spec.md`
- [Open UI Interest Invokers](https://open-ui.org/components/interest-invokers.explainer/)(340ac5b)、React Aria Components 1.23.0 の `PreviewTrigger`
- Modern Web Guidance の `viewport-aware-dropdowns`
