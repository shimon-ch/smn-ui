# DropZone

ファイルを、選ぶ画面からだけでなく、まわりのどこに落としても入れられる欄。

```tsx
<DropZone
  accept="image/*"
  description="JPEG か PNG。10枚まで"
  error={wrong && `「${wrong}」は画像ではありません`}
  label="参考の写真"
  multiple
  name="photos"
  onReject={(files) => setWrong(files[0]?.name)}
/>
```

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `dropFiles`。落としたファイルと、貼ったファイルを `<input type="file">` に入れる。`acceptsFile` は、`accept` の読み方だけを取り出したもの |
| `react` | [FileField](./file-field.md) を中に置く |

着手前は Web Component を作るつもりだった。画面の状態は「今、上にファイルがある」だけで、関数1つで足りたのでやめた。

## 決めたこと

- **ファイルを選ぶボタンを必ず中に持つ。** 落とすことは、できる人だけの近道にする。キーボードでも、指でも、選ぶ画面から入れられる
- 入れる先は、標準の `<input type="file">`。フォームでそのまま送れ、`required` も働く
- 合わないファイルは受け取らず、`onReject` で知らせる。落としたファイルは、ブラウザが `accept` を確かめない
- `multiple` がなければ、最初の1つだけを受け取る
- 欄にフォーカスがあるときは、貼っても入る。画面を撮ってすぐ貼る使い方のため
- 使えない欄に落としても、ページがそのファイルに置き換わらないようにする
- 落とせることを書いた文は、指で操作する端末では出さない

## 制約

- 続けて落とすと、前に選んだものと入れ替わる。標準の欄と同じ
- フォルダは受け取れない。文字やリンクも受け取らない
- `accept` の確かめは、名前の終わりとブラウザが付けた種類だけを見る。中身は、受け取る側で確かめる
- 手元のフォルダから実際に引っ張る操作は、まだ確かめていない。テストは、作ったイベントで行った

## 出典(2027-01-01 に確認)

- [HTML の `accept`](https://html.spec.whatwg.org/multipage/input.html#attr-input-accept)、[Drag and drop](https://html.spec.whatwg.org/multipage/dnd.html)
- React Aria Components 1.23.0 の `DropZone`
- Modern Web Guidance の `drag-and-drop`
- デジタル庁デザインシステム React 版の `FileUpload`
