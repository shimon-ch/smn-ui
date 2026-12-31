# Checkbox

選ぶか選ばないかを、1つずつ決める。

```tsx
<Checkbox error={error} name="agree" required>取り消しの決まりに同意する</Checkbox>
<Checkbox checked={all} indeterminate={some && !all} onChange={toggleAll}>全員が来る</Checkbox>
```

## 層

標準の `<input type="checkbox">` をそのまま使う。Space とフォームへの参加はブラウザが持つ。

## 決めたこと

- **文は必須で、文を押しても切り替わる。** 押せる高さは、マウスで 40px、指で 44px ある
- `indeterminate` は、一部だけ選ばれていることを示す。送られる値には影響しない。属性がなくプロパティでしか渡せないので、描画のたびに当て直す
- 選んである印は形でも示す。選ぶとチェック、一部なら横線
- `error` を渡すと、誤りとして伝え、補助の文より先に読ませる

## 制約

- `indeterminate` は JS が動くまで出ない。その間は、選んでいない見た目になる
- 複数の欄をまとめる組(CheckboxGroup)は、まだない。`<fieldset>` と `<legend>` を使う

## 出典(2027-01-01 に確認)

- [APG Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)
- Modern Web Guidance の `checkbox`
- デジタル庁デザインシステム React 版の `Checkbox`
