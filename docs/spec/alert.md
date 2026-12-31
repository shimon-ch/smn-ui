# Alert

画面の中に出したままにする知らせ。消えてよい短い知らせは [Toast](./toast.md)、答えを求めるものは [Dialog](./dialog.md) を使う。

```tsx
<Alert title="残り1枠です" tone="warning">お早めに予約してください。</Alert>
<Alert role="alert" tone="danger">予約できませんでした</Alert>
```

標準の要素だけで作る。

## 読み上げ

- 種類は、色のほかに、アイコンの形と文(「お知らせ」「完了」「注意」「エラー」)で伝える。文は `toneText` で変えられる
- 初めから画面にあるときは、役割を付けない。ページを開くたびに割り込んで読まれるのを防ぐため
- 操作の後に出すときは、使う側が `role="status"`(手が空いたら読む)か `role="alert"`(すぐ読む)を足す

## 制約

- 題は見出しにしない。目次に載せたいときは、`title` に `Heading` を渡す
- 閉じるボタンはない。`children` に置く

## 出典(2027-01-01 に確認)

- [APG Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)
- [Open UI の調査](https://open-ui.org/components/alert.research/)。名前だけで、提案はまだない
