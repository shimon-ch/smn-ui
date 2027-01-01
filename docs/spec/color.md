# ColorPicker と、色を選ぶ部品

```tsx
<ColorPicker aria-label="背景の色" defaultValue="#1f62d0" name="background">
  <ColorArea />
  <ColorSlider channel="hue" />
  <ColorField />
  <ColorSwatchPicker aria-label="よく使う色" options={[{ label: "あおば青", value: "#1f62d0" }]} />
</ColorPicker>
```

色を1つ選べればよいだけなら、`<TextField type="color">` で足りる。ブラウザの選ぶ画面が開く。画面の中に置いたまま、見比べながら決めるときに `ColorPicker` を使う。

| 部品 | すること |
|---|---|
| `ColorPicker` | 中に置いた部品で、1つの色を決める |
| `ColorArea` | 横で鮮やかさ、縦で明るさを決める面 |
| `ColorSlider` | 色相、鮮やかさ、明るさ、不透明度の1つを動かす |
| `ColorWheel` | 色相を輪の上で決める |
| `ColorField` | `#1f62d0` の形で書く。単独でも使える |
| `ColorSwatchPicker` | 決まった色から選ぶ。単独でも使える |
| `ColorSwatch` | 色の見本 |

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 色を読む `parseColor`、書く `formatColor`、名前を付ける `describeColor`。押した場所で値を動かす `rangePlane`、`rangeWheel` |
| `react` | 1つの色を持ち、中の部品に渡す |

どのつまみも、中身は標準の `<input type="range">`。Web Component は作っていない。

## キーボード

| 部品 | キー | 動き |
|---|---|---|
| `ColorArea` | ←、→ | 鮮やかさ。Shift を足すと10ずつ |
| | ↑、↓ | 明るさ。Shift を足すと10ずつ |
| `ColorSlider`、`ColorWheel` | 矢印、Home、End など | 標準のつまみと同じ |
| `ColorSwatchPicker` | 矢印 | 標準のラジオボタンと同じ |

## 決めたこと

- **色を、必ず言葉と数でも伝える。** つまみは「40度、オレンジ」のように、値と色の名前を読む。見本には「暗い青」のような名前が付く
- 色の名前は、見た目の明るさと色相(OKLCH)から付ける。色相の数だけで決めると、黄と青が同じ明るさになり、茶色も呼べない。日本語でないページでは `describe` で差し替える
- 動きの向きと違う矢印を押したら、もう片方のつまみへフォーカスも移す。読み上げが、動いた方の値を読むようにするため
- 灰色や黒にしても、色相を覚えておく。`#808080` からは色相が分からず、鮮やかさを戻したときに赤になってしまう
- `ColorField` は、全角、`#` の書き忘れ、3桁の書き方も読む。読めなければ文字を残し、直し方を伝える
- 面と輪のつまみにフォーカスがあるときは、白、黒、白の輪で囲む。下の色を選べないので、`--smn-color-accent` の輪では見えないことがある
- 送る値は `#1f62d0` の形。透けるときだけ8桁にする

## 制約

- 色の空間は HSB だけ。sRGB の外の色(`oklch()` や `display-p3`)は扱えない
- 選んだ2色の読みやすさ(コントラスト比)は調べない
- `ColorField` のほかは、JS が動く前は動かない
- `ColorSwatchPicker` は `required` を持たない。必ず選んでもらうなら `defaultValue` を渡す
- 名前の付け方は、16色で日本語の呼び方と合うことを確かめた。境目の色では、人によって呼び方が違う
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [HTML の `input type=color`](https://html.spec.whatwg.org/multipage/input.html#color-state-(type=color))
- [APG Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- React Aria Components 1.23.0 の `ColorArea` ほか。2つのつまみを1つの面に置き、動かした方へフォーカスを移す考え方を学んだ
- [OKLab の変換](https://bottosson.github.io/posts/oklab/)
- Open UI には、提案も調査もない
