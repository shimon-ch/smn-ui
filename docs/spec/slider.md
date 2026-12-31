# Slider、RangeSlider

おおよその値を、つまみを動かして選ぶ。正しい数を入れるなら `NumberField` を使う。

```tsx
<Slider formatValue={(n) => `${n}分`} label="撮影の長さ" max={120} min={10} name="minutes" step={10} />
<RangeSlider formatValue={yen} label="予算" max={50000} onValueChange={([min, max]) => …} step={1000} />
```

## 層

標準の `<input type="range">` をそのまま使う。矢印、Home、End、PageUp、PageDown と、指での操作はブラウザが持つ。React は、名前と、見せる値を結び付ける。

`RangeSlider` は、`<input type="range">` を2つ重ねる。押した場所に近い方を動かすことと、追い越さないことは、`aria` の `rangePair` が持つ。着手前は Web Component を作るつもりだったが、関数1つで足りた。

## 決めたこと

- **今の値を、いつも文字で見せる。** つまみの位置だけでは、正しい値が分からない
- `formatValue` を渡すと、見せる値と読み上げる値(`aria-valuetext`)が同じ文になる
- 今の値までの帯は、CSS だけで描く。Firefox には専用の擬似要素があり、ほかではつまみの `border-image` を伸ばす。JS が動く前も、値と帯がずれない
- 帯は太さでも示す。色が見分けられなくても、どこまでかが分かる
- 見せる値の幅は、いちばん長い値で先に取る。動かしている間に、つまみの場所がずれない
- フォームを最初に戻すと、見せる値も戻る

`RangeSlider` では、さらに次のように決めた。

- 始まりと終わりは、同じ値で並ぶところまで動く。追い越して入れ替わることはない
- 2つが重なったら、動かした向きでどちらかを選ぶ。右の端で重なっても、左へ動かせる
- つまみをつかんだだけでは、値を変えない。線を押すと、近い方がそこへ移る。引っ張らずに動かせる(WCAG 2.2 の 2.5.7)
- どちらのつまみにいるかが分かるように、フォーカスの線は、つまみだけを囲む

## 制約

- 送信される値は、触らなくても必ず入る。「まだ選んでいない」を区別できない
- 目盛りと、縦の向きは、まだない
- `RangeSlider` の片方が動ける範囲は、読み上げでは分からない。標準のつまみは、`min` と `max` を変えると、つまみの場所も変わってしまうため
- `RangeSlider` は、JS が動く前はキーボードだけで動く

## 出典(2027-01-01 に確認)

- [APG Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- [Open UI Enhanced Range Input](https://open-ui.org/components/enhanced-range-input.explainer/)
- [APG Slider (Multi-Thumb)](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/)
- Modern Web Guidance の `slider`
