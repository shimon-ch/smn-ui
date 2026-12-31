# ToggleButtonGroup

少ない選択肢を横に並べ、押したらすぐ切り替わる。並べ方、期間、表示の種類など。

```tsx
<ToggleButtonGroup aria-label="表示" onValueChange={setView} value={view}>
  <ToggleOption value="day">日</ToggleOption>
  <ToggleOption value="week">週</ToggleOption>
</ToggleButtonGroup>
```

`multiple` を付けると、いくつも選べて、値は配列になる。

## どれを使うか

- フォームの中で答えを選ぶなら `RadioGroup`。縦に並び、説明を付けられる
- 下の中身をまるごと切り替えるなら `Tabs`
- 選択肢が5つを超えるか、文が長いなら `Select`

## 層

標準の `<input type="radio">` と `<input type="checkbox">` だけで作る。Web Component は要らない。

## キーボード

ブラウザの動きのまま。1つを選ぶときは、Tab で入り、矢印キーで選び直す。いくつも選ぶときは、Tab で1つずつ移り、Space で切り替える。

## 決めたこと

- React Aria は `role="radio"` を付けたボタンで作る。こちらは本物の入力欄を使う。フォームで送れ、JS が動く前でも選べる
- 選んだことは、色のほかに文字の太さでも示す
- フォームを最初に戻すと、`defaultValue` に戻る。値を React が持つときは戻さず、その値を見せ続ける

## 制約

- 1つを選ぶ形では、選ばない状態に戻せない
- 長い文を入れて折り返すと、角の丸みが端に揃わない

## 出典(2027-01-01 に確認)

- [APG Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)
- React Aria Components の `ToggleButtonGroup`
