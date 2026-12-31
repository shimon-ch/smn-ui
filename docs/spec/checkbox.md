# Checkbox、CheckboxGroup

選ぶか選ばないかを、1つずつ決める。いくつかをまとめて1つの問いにするなら `CheckboxGroup` に入れる。

```tsx
<Checkbox error={error} name="agree" required>取り消しの決まりに同意する</Checkbox>
<Checkbox checked={all} indeterminate={some && !all} onChange={toggleAll}>全員が来る</Checkbox>

<CheckboxGroup label="連絡の方法" name="by" onValueChange={setBy} required>
  <Checkbox value="mail">メール</Checkbox>
  <Checkbox value="tel">電話</Checkbox>
</CheckboxGroup>
```

## 層

標準の `<input type="checkbox">` をそのまま使う。Space とフォームへの参加はブラウザが持つ。組は `<fieldset>` と `<legend>`。

## 決めたこと

- **文は必須で、文を押しても切り替わる。** 押せる高さは、マウスで 40px、指で 44px ある
- `indeterminate` は、一部だけ選ばれていることを示す。送られる値には影響しない。属性がなくプロパティでしか渡せないので、描画のたびに当て直す
- 選んである印は形でも示す。選ぶとチェック、一部なら横線
- `error` を渡すと、誤りとして伝え、補助の文より先に読ませる

### CheckboxGroup

- **`required` は「1つ以上選ぶ」を意味する。** 標準の `required` を欄に付けると、すべてを選ぶまで送れない。組として確かめ、足りなければ、ブラウザが最初の欄に `missingText` を出す
- 選んだ値は配列で渡す。フォームでは、選んだ数だけ同じ名前で送る
- 自分では値を持たず、欄から読む。React が動く前に選んだものも残る
- `value` のない `Checkbox` は、組に入らない。「すべて選ぶ」の欄を、同じ囲みの中に置ける
- どの欄も Tab で止まる。矢印キーでは移らない。標準の振る舞いのまま

## 制約

- `indeterminate` は JS が動くまで出ない。その間は、選んでいない見た目になる
- `CheckboxGroup` の `required` は、JS が動くまで確かめられない。サーバーでも確かめる
- 「必須」は、組の名前に続けて読まれる。`fieldset` には、必須を伝える属性がない

## 出典(2027-01-01 に確認)

- [APG Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)
- Modern Web Guidance の `checkbox`
- デジタル庁デザインシステム React 版の `Checkbox`
- React Aria Components 1.23.0 の `CheckboxGroup`
