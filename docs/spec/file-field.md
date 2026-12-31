# FileField

手元のファイルを選ぶ。

```tsx
<FileField accept="image/png,image/jpeg" description="JPEG か PNG。10枚まで" label="参考の写真" multiple name="photos" />
```

## 層

標準の `<input type="file">` をそのまま使う。選ぶ画面を開くこと、欄に落として選ぶこと、フォームへの参加はブラウザが持つ。

## 決めたこと

- **形式、数、大きさの上限は、`description` に書く。** `accept` は選ぶ画面で絞るだけで、違う形式を防げない。受け取る側でも確かめる
- 2つ以上選ぶと、名前と大きさを下に並べる。ブラウザは数しか出さないため
- ラベル、必須、誤りの文の約束は [TextField](./text-field.md) と同じ

## 制約

- 「ファイルを選択」などの文はブラウザが決め、変えられない。ページでなく、ブラウザの言語で出る
- 選んだものから1つだけ外すこと、送る途中の表示はない
- 値を React から入れることはできない(ブラウザが許していない)

## 出典(2027-01-01 に確認)

- [Open UI File](https://open-ui.org/components/file/)
- デジタル庁デザインシステム React 版の `FileUpload`
