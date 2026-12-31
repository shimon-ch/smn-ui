# ProgressBar、Meter、ProgressList

| 部品 | 使うとき |
|---|---|
| `ProgressBar` | 終わりのある作業が、どこまで進んだか |
| `Meter` | 決まった幅の中の、今の量。容量、予約の埋まり具合 |
| `ProgressList` | いくつかの段階のうち、どこにいるか |

```tsx
<ProgressBar label="写真を送る" value={42} />
<ProgressBar label="準備しています" />
<Meter label="保存した写真" max={8} value={3} valueText="8枚中3枚" />
<ProgressList aria-label="予約の手順" current="who" steps={STEPS} />
```

標準の `<progress>`、`<meter>`、`<ol>` を使う。

## 読み上げ

- 値は要素が読み上げる。横に見える文は、二重に読ませない
- `ProgressList` の段階は、名前の後に「完了」「現在」「未完了」を足す。番号とチェックの見た目だけに頼らない

## 決めたこと

- `value` を書かない `ProgressBar` は、どれだけかかるか分からないことを示す。棒が動き続ける。`prefers-reduced-motion` では、止めずに遅くする。止めると、固まったように見えるため
- 進むたびに読み上げさせない。終わったことを伝えるのは使う側(`Toast` など)
- `Meter` の色は、標準の `low`、`high`、`optimum` で変わる

## 制約

- 見た目は `::-webkit-` と `::-moz-` の擬似要素に頼る。仕様にはない
- `Meter` の色の意味は、読み上げられない。`valueText` に書く

## 出典(2027-01-01 に確認)

- HTML の仕様の [progress](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element) と [meter](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element)
- `modern-web-guidance` の progress
- React Aria Components の `ProgressBar`、`Meter`、`ProgressList`
