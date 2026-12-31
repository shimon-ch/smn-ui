# Slider

おおよその値を、つまみを動かして選ぶ。正しい数を入れるなら `NumberField` を使う。

```tsx
<Slider formatValue={(n) => `${n}分`} label="撮影の長さ" max={120} min={10} name="minutes" step={10} />
```

## 層

標準の `<input type="range">` をそのまま使う。矢印、Home、End、PageUp、PageDown と、指での操作はブラウザが持つ。React は、名前と、見せる値を結び付ける。

## 決めたこと

- **今の値を、いつも文字で見せる。** つまみの位置だけでは、正しい値が分からない
- `formatValue` を渡すと、見せる値と読み上げる値(`aria-valuetext`)が同じ文になる
- 今の値までの帯は、CSS だけで描く。Firefox には専用の擬似要素があり、ほかではつまみの `border-image` を伸ばす。JS が動く前も、値と帯がずれない
- 帯は太さでも示す。色が見分けられなくても、どこまでかが分かる
- フォームを最初に戻すと、見せる値も戻る

## 制約

- 送信される値は、触らなくても必ず入る。「まだ選んでいない」を区別できない
- つまみが2つのもの、目盛り、縦の向きは、まだない

## 出典(2027-01-01 に確認)

- [APG Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- [Open UI Enhanced Range Input](https://open-ui.org/components/enhanced-range-input.explainer/)
- Modern Web Guidance の `slider`
