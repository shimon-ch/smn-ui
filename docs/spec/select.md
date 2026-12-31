# Select

決まった候補から1つ選ぶ。

```tsx
<Select description="当日に変えられます" error={error} label="撮影の種類" name="kind" required>
  <option value="">選んでください</option>
  <option value="753">七五三</option>
</Select>
```

## 層

標準の `<select>` をそのまま使う。値、キーボード操作、フォームへの参加はブラウザが持つ。React は、ラベル、補助の文、誤りの文を結び付ける。

## 決めたこと

- **ラベルは必須で、隠せない。** 置く順は、ラベル、補助の文、選ぶ欄、誤りの文
- **必須は「必須」と書く。** ラベルとの間に空白を入れる。ないと「種類必須」と1語で読まれる
- 誤りの文は、補助の文より先に読ませる。直すために要るのは誤りの文だから
- **一覧の見た目を変えるのは、マウスで操作する端末だけ。** 指で操作する端末では、使い慣れた OS の一覧を残す
- 文字は 16px を下回らない

## 制約

- 一覧の見た目が変わるのは、`appearance: base-select` を持つブラウザだけ(Chrome と Edge 135 以降、Safari 27 以降。Firefox は未対応)。ほかでは OS の一覧が出る
- 誤りの文が後から出ても、自動では読み上げない。送信したときに欄へフォーカスを移すのは、Form で決める

## 出典(2027-01-01 に確認)

- [Open UI Customizable Select](https://open-ui.org/components/customizable-select.explainer/)
- デジタル庁デザインシステム React 版の `Select`
- Modern Web Guidance の `branded-select-styling`
