# TextField、TextArea

1行か、複数行の文を入れる。

```tsx
<TextField
  autoComplete="name"
  description="ひらがなで書いてください"
  error={error}
  label="ふりがな"
  name="kana"
  required
/>
<TextArea label="連絡したいこと" name="note" rows={5} />
```

## 層

標準の `<input>` と `<textarea>` をそのまま使う。React は、ラベル、補助の文、誤りの文を結び付ける。

## 決めたこと

ラベル、必須、補助の文、誤りの文の約束は、Select、NumberField、RadioGroup と同じ。

- **ラベルは必須で、隠せない。** 置く順は、ラベル、補助の文、欄、誤りの文
- **入れ方は `description` に書く。** placeholder は打つと消え、薄くて読みにくい
- 誤りの文は、補助の文より先に読ませる
- **誤りがなくても `aria-invalid="false"` を書く。** 書かないと、空の必須欄を、触る前から誤りとして伝えるブラウザがある
- 文字は 16px を下回らない。下回ると、iPhone が触れたときに画面を拡大する
- `TextArea` は、縦にだけ広げられる
- `type="number"` は型で書けない。`NumberField` を使う

## 制約

- いつ誤りを出すかは、使う側が決める。打っている間は出さず、欄を出たときか送ったときに出す。変換の途中の文字を誤りにしないためでもある
- 誤りの文が後から出ても、自動では読み上げない。送ったときに、最初の誤りへフォーカスを移すのは使う側で行う。Form を作るときに受け持つか決める
- パスワードを見せるボタン、検索を消すボタンはない

## 出典(2027-01-01 に確認)

- Modern Web Guidance の `forms`、`accessible-error-announcement`
- デジタル庁デザインシステム React 版の `Input`、`Textarea`
