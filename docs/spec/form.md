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
| `aria` | `focusErrorAfterSubmit`。送った後に誤りが出たら、最初の誤りの欄へ移ること。`announceError`。後から出た誤りの文を読み上げること |
| `react` | 標準の要素への橋渡し |

## 決めたこと

- 移るのは、送った後だけ。打っている途中で誤りが出ても動かさない
- サーバーの返事が遅れて出た誤りにも移る。待つ間に打ち始めていたら、動かさない
- 誤りの欄は `aria-invalid="true"` で見つける。smn-ui の欄は、`error` を渡すと付ける
- **後から出た誤りの文は、欄の名前に続けて読み上げる。** 欄を離れたときや、サーバーの返事で出た誤りは、画面を見ない人に伝わらない。WCAG 2.2 の 4.1.3 が求めること
- 送った後に誤りの欄へ移ったときは、読み上げない。移った先で読まれるので、二重になり、ほかの欄の誤りまで続けて流れる
- 初めから出ている誤りは読み上げない。直したら、読み上げの場所からも消す
- 送るボタンを `disabled` にしない。なぜ送れないのかを、押して知る道がなくなるため

## 制約

- `noValidate` を付けないと、`required` などの誤りは、ブラウザの吹き出しで出る
- 誤りのまとめを上に出す部品はない。`Alert` で組む
- `Form` を使わず、送った後に自分でフォーカスを移すと、出た誤りがすべて読み上げられる
- 読み上げは、読み上げの場所に文が入ることまでを確かめた。スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [WCAG 2.2 の 3.3.1 エラーの特定](https://www.w3.org/TR/WCAG22/#error-identification)
- [WCAG 2.2 の 4.1.3 状態の知らせ](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)。欄の誤りの文が、例に挙がっている
- React Aria の `useField`。誤りの文は欄の説明に入れるだけで、読み上げない。ここは合わせなかった
- React Aria Components の `Form`
- `modern-web-guidance` の validate-input-after-interaction と accessible-error-announcement。欄を離れて出た誤りを、少し待ってから欄の名前を付けて読み上げる。VoiceOver が前と同じ文を読まないことも、ここの skeleton に書いてある
