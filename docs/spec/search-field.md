# SearchField

探す言葉を入れる。

```tsx
<SearchField label="お客様を探す" onChange={(e) => setText(e.target.value)} value={text} />
```

標準の `<input type="search">` に、消すボタンを足す。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `clearable`。Esc とボタンで空にすること |
| `react` | ラベルと文の対応付け |

ブラウザが持つ消すボタンは使わない。Firefox にはなく、キーボードでも押せないため。

## キーボード

| キー | 動き |
|---|---|
| Esc | 文があれば消す。なければ、外のダイアログなどに任せる |

変換中の Esc は、変換を取り消す操作に譲る。

## 決めたこと

- 消した後も、フォーカスは欄に残す
- 消したことは、打ったのと同じように `onChange` で届く
- ダイアログの中では、1回目の Esc は文だけを消す

## 出典(2027-01-01 に確認)

- [HTML の仕様 検索の状態](https://html.spec.whatwg.org/multipage/input.html#text-(type=text)-state-and-search-state-(type=search))
- React Aria の `useSearchField`
