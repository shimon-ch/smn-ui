# Form、Label、Description、FieldError、Group

```tsx
<Form noValidate onSubmit={submit}>
  <TextField error={errors.name} label="お名前" name="name" required />
  <Button type="submit" variant="main">予約する</Button>
</Form>
```

`Form` は標準の `<form>` に、誤りへの移動を足す。検証の規則は、使う側か標準の属性が持つ。

`Label`、`Description`、`FieldError`、`Group` は、自前の欄を組むときに使う。smn-ui の欄は、ラベルも誤りの文も自分で持つ。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `focusErrorAfterSubmit`。送った後に誤りが出たら、最初の誤りの欄へ移ること |
| `react` | 標準の要素への橋渡し |

## 決めたこと

- 移るのは、送った後だけ。打っている途中で誤りが出ても動かさない
- サーバーの返事が遅れて出た誤りにも移る。待つ間に打ち始めていたら、動かさない
- 誤りの欄は `aria-invalid="true"` で見つける。smn-ui の欄は、`error` を渡すと付ける
- 送るボタンを `disabled` にしない。なぜ送れないのかを、押して知る道がなくなるため

## 制約

- `noValidate` を付けないと、`required` などの誤りは、ブラウザの吹き出しで出る
- 誤りのまとめを上に出す部品はない。`Alert` で組む

## 出典(2027-01-01 に確認)

- [WCAG 2.2 の 3.3.1 エラーの特定](https://www.w3.org/TR/WCAG22/#error-identification)
- React Aria Components の `Form`
- `modern-web-guidance` の validate-input-after-interaction
