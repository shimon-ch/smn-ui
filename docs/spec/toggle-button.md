# ToggleButton

押すたびに、入りと切りが替わるボタン。

```tsx
<ToggleButton defaultPressed onPressedChange={setMine}>自分の担当だけ</ToggleButton>
```

## 層

標準の `<button>` に `aria-pressed` を付ける。状態は React が持つ。Space と Enter はブラウザが持つ。

## 決めたこと

- **文は、押しても変えない。** 「ミュート」のまま「押されている」と読まれる。文も変えると「ミュート解除、押されている」となり、意味が逆になる
- 押してある状態は塗りで示す。明るさが大きく変わるので、色が見分けられなくても違いが分かる。強制カラーモードでは選択の色を使う
- 設定をその場で切り替えるなら `Switch`、送信する値なら `Checkbox` を使う
- アイコンだけのものは、まだない

## 制約

- JS が動くまで、押しても変わらない
- 塗りが主なボタンと同じなので、隣に並べると見分けにくい

## 出典(2027-01-01 に確認)

- [APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- Open UI の Press Buttons(休止中)
