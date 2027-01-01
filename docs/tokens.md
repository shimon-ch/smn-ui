# トークン

smn-ui は、癖のない標準の見た目を渡す。自分のサービスの見た目にするときは、部品を作り直さず、必要なトークンだけを上書きする。

```css
@import "@shimon-ch/smn-ui/styles.css";

:root {
  --smn-color-accent: light-dark(#0b6b4f, #6fd3ae);
  --smn-radius: 0.75rem;
}
```

上書きしなかったものは標準のまま残る。値は [`src/styles/tokens.css`](../src/styles/tokens.css) にある。

この考え方は、デジタル庁デザインシステムの[ローカルデザインシステム](https://design.digital.go.jp/dads/guidance/local-design-system/)に学んだ(2026-12-31 に確認)。取り入れたのは、変えてよいものと守るものを分けて示す仕組みだけで、見た目の値は取り入れていない。

## 変えてよいもの

### 色

| トークン | 使う場所 | 守る基準 |
|---|---|---|
| `--smn-color-background` | 画面と入力欄の地 | |
| `--smn-color-surface` | メニュー、ダイアログ、通知の地 | |
| `--smn-color-text` | 本文 | 地と 4.5:1 以上 |
| `--smn-color-text-muted` | 補助の文 | 地と 4.5:1 以上 |
| `--smn-color-border` | 区切り線。なくても意味が伝わる線 | |
| `--smn-color-border-control` | 入力欄やボタンの枠 | 地と 3:1 以上 |
| `--smn-color-accent` | 主のボタン、選択中、フォーカスの輪 | 地と 4.5:1 以上(文字にも使うため) |
| `--smn-color-danger` | 誤り、取り消せない操作 | 地と 4.5:1 以上。意味を変えない |
| `--smn-color-success` | 済んだこと | 地と 4.5:1 以上。意味を変えない |
| `--smn-color-warning` | 気をつけること | 地と 4.5:1 以上。意味を変えない |

`accent` と `danger` の上に載る文字は、[`contrast-color()`](https://developer.mozilla.org/docs/Web/CSS/color_value/contrast-color) が黒か白を選ぶ。自分で決めるときだけ `--smn-color-on-accent`、`--smn-color-on-danger` を書く。

`contrast-color()` は 2026-04-10 に Baseline の Newly available になった(web-features 3.51.0)。未対応のブラウザでは、明るい配色で白、暗い配色で濃い灰色になる。この組み合わせで読めない色を選んだときは、`--smn-color-on-accent` も書く。

#### コントラストを上げている人

OS でコントラストを上げている人(`prefers-contrast: more`)には、標準の色を、文字と地が 7:1 以上、区切り線も 3:1 以上になる組に替える。

色を上書きすると、この人たちにも上書きした色が出る。自分の色でも 7:1 の組を用意する。

```css
@media (prefers-contrast: more) {
  :root {
    --smn-color-accent: light-dark(#064a35, #a5ecd0);
  }
}
```

### 文字、寸法、影

文字の大きさと余白は `rem` で決まる。OS で文字を大きくしている人に合わせるには、ページの `<head>` に次を書く。Chrome と Edge の 146 からで、ほかのブラウザでは何も起きない(web-features 3.51.0)。`:root` の `font-size` は決めない。

```html
<meta name="text-scale" content="scale" />
```

| トークン | 標準 | 守る基準 |
|---|---|---|
| `--smn-font-family` | OS の日本語書体 | |
| `--smn-font-size` | 1rem | 入力欄は 16px を下回らない |
| `--smn-line-height` | 1.7 | 1.5 を下回らない |
| `--smn-spacing` | 0.25rem | 余白はすべてこの倍数。密度はこれで変える |
| `--smn-control-height` | 2.5rem | 24px を下回らない。指で操作する端末では 44px を下回らない |
| `--smn-radius` | 0.375rem | |
| `--smn-shadow` | 重なるものの影 | 影だけで境目を示さない |

### 部品ごと

一部の部品だけ変えたいときに書く。書かなければ共通の値を使う。

| トークン | 書かないときの値 |
|---|---|
| `--smn-button-radius` | `--smn-radius` |
| `--smn-field-radius` | `--smn-radius` |
| `--smn-overlay-radius` | `--smn-radius` の 1.5 倍 |

## 変えられないもの

トークンにしていない。変えると、使えない人が出るため。

- フォーカスの輪の太さと、出すかどうか
- 上の表の下限。小さい値を書いても、ライブラリが下限で止める
- 強制カラーモードでの表示
- 動きを減らす設定への対応

`--_` で始まる名前はライブラリの内部のもの。予告なく変わるので、上書きしない。

## 上書きのしかた

- **読み込む順番は問わない。** 標準の値は `@layer` の中にある。レイヤーの外に書いた値が必ず勝つ
- **画面の一部だけ変えられる。** `:root` でなく要素に書くと、その中だけに効く。触れたときの色のような派生する色も、その場で計算し直す
- **明るい配色と暗い配色を1行で書く。** `light-dark(明, 暗)` を使う。1色だけ書くと、両方に使われる

## 制約

- **色の基準は、ライブラリが止められない。** 寸法の下限と違い、CSS だけでは 4.5:1 を割った値を直せない。上書きしたら確かめる
- 名前を変えると利用者の CSS が壊れる。足すのは、具体的に要る場面が出てからにする
