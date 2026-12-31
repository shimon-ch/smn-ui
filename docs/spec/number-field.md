# NumberField

数を入れる。少し増減することもある。電話番号や郵便番号のように、計算しない数字には `TextField` を使う。

```tsx
<NumberField label="人数" max={12} min={1} name="people" onValueChange={setPeople} value={people} />
```

React なしでも使える。

```html
<script type="module">import "@shimon-ch/smn-ui/elements/number-field";</script>
<label for="people">人数</label>
<smn-number-field min="1" max="12">
  <input id="people" name="people" inputmode="numeric" autocomplete="off" />
  <button type="button" data-step="-1" aria-label="人数 減らす">-</button>
  <button type="button" data-step="1" aria-label="人数 増やす">+</button>
</smn-number-field>
```

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 文を数にする `parseNumber`、刻みを数える `stepNumber`、押し続けると繰り返す `pressRepeat` |
| `elements` | `<smn-number-field>`。矢印キー、ボタン、欄を出たときに半角へそろえること |
| `react` | ラベルと文の対応付け、`number \| null` の受け渡し |

標準の `<input type="number">` は使わない。全角の数字そのものは受け取るが、記号が混じると、黙って別の数になるか、空になる。文を差し込んで確かめた結果(2027-01-01、Playwright の3つのブラウザ。実際の日本語入力では、まだ試していない):

| 入れた文 | Chromium、WebKit | Firefox | NumberField |
|---|---|---|---|
| `１。５` | **15** | 空 | 1.5 |
| `ー３` | -3 | 空 | -3 |
| `１，２００` | 1200 | 空 | 1200 |
| `12名` | 12 | 空 | 読まず、文を残す |

## 全角の数字

日本語入力を切り替えずに打っても、直させない。

| 打った文 | 読む数 |
|---|---|
| `１２` | 12 |
| `ー３`、`－３` | -3。「-」のつもりの長音とダッシュも受け取る |
| `１。５` | 1.5。「.」のつもりの句点も受け取る |
| `１，２００`、`1、200` | 1200。3桁ごとの区切りだけを受け取る |
| `12名`、`十二`、`1,2` | 読まない(`null`) |

打っている間は書き換えない。変換の途中で欄を変えると、入力が壊れるため。欄を出たときに半角へそろえる。

## キーボード

| キー | 動き |
|---|---|
| ↑、↓ | 1段ずつ増減する。刻みに合わない値からは、進む向きで最初に合う値へ移る |

変換中の上下は、候補を選ぶ操作に譲る。APG の Home、End、PageUp、PageDown は使わない。Home と End は、文字の端へ移る操作として残す。

## 決めたこと

- **役割は、ふつうの入力欄のまま。** React Aria は、VoiceOver が `spinbutton` の欄に移れないことを理由に、役割を外している。ここも同じにした
- **打った数を、黙って直さない。** 範囲の外の数も、読めない文も、そのまま残す。`onValueChange` が受け取った値を確かめ、`error` で伝える。React Aria は範囲の中へ直すが、打った人が気づかないおそれがある
- ボタンと矢印キーは、`min` と `max` で止まる。空のときは、増やすと下限から、減らすと上限から始める
- 値を React が持ち、変えることを断ると、欄は元の数に戻る
- 増減した値は読み上げる。ボタンの名前には、ラベルを含める
- iPhone の数字キーボードには「-」がない。負の数を入れられるときは、文字のキーボードを出す

## 制約

- 送信される値は、欄の文。欄を出るか Enter で送れば半角になるが、読めない文はそのまま届く。`form.requestSubmit()` で送ると、全角のまま届くことがある。受け取る側でも確かめる
- 端まで来てもボタンは押せるまま。押せなくすると、フォーカスが外れるため
- 桁区切りや通貨の表示はない
- JS が動くまで、ボタンは働かない。欄には打てる

## 出典(2027-01-01 に確認)

- [APG Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/)
- React Aria の `useNumberField`、`useNumberFieldState`、`NumberParser`
- デジタル庁デザインシステム。全角を半角に直す指針は見つからなかった
