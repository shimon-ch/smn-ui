# RadioGroup

少ない候補を見比べて、1つ選ぶ。6つ以上あるなら `Select` を使う。

```tsx
<RadioGroup label="時間帯" name="slot" onValueChange={setSlot} required value={slot}>
  <Radio description="10:00から" value="am">午前</Radio>
  <Radio value="pm">午後</Radio>
  <Radio disabled value="night">夕方(満席)</Radio>
</RadioGroup>
```

## 層

標準の `<fieldset>`、`<legend>`、`<input type="radio">` を使う。選べるものを1つに保つこと、矢印キー、フォームへの参加はブラウザが持つ。

## キーボード

| キー | 動き |
|---|---|
| Tab | 選んであるもの、なければ端のものへ移る。組の中は1回で抜ける |
| 矢印 | 次か前へ移り、選ぶ。端まで行くと反対の端へ回る |
| Space | 選ぶ |

## 決めたこと

- `fieldset` に `role="radiogroup"` を付ける。`fieldset` のままでは、必須と誤りを組に対して伝えられない
- **`value={null}` は、まだ選んでいないこと。** `undefined` は、値を React で持たないこと
- `name` を書かなければ、ほかの組とぶつからない名前を付ける。送信するなら `name` を書く
- 誤りは、色に加えて文とアイコンで示す

## 制約

- 一度選ぶと、選んでいない状態には戻せない。要るなら「決めていない」を候補に入れる
- `<Radio>` を `RadioGroup` の外に置くと、エラーになる

## 出典(2027-01-01 に確認)

- [APG Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)
- デジタル庁デザインシステム React 版の `Radio`
- Modern Web Guidance の `forms`
