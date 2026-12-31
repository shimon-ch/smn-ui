# Popover

ボタンで開く、ページを止めない重ね表示。

```tsx
<PopoverTrigger>
  <Button>予約を絞り込む</Button>
  <Popover aria-label="予約の絞り込み">…</Popover>
</PopoverTrigger>
```

応答するまで先へ進めない場面には使わない。それは Dialog で作る。

## 層

標準の `popover="auto"` と `popovertarget` だけで足りる。JavaScript は持たない。React は `id` を対応付け、名前(`aria-label` か `aria-labelledby`)を型で必須にする。

中に置いた `Button` は、外の開閉に結び付かない。

## 操作

| 操作 | 結果 |
|---|---|
| ボタンを押す、Enter、Space | 開く。もう一度で閉じる |
| Tab | 開いたあと、中の最初の部品へ移る |
| Esc | 閉じて、ボタンへ戻る |
| 外側を押す | 閉じる |

開いただけでは、フォーカスは動かない。

## 制約

- 閉じるボタンはまだない。Dialog と一緒に決める
- 位置合わせを持たないブラウザでは、画面の中央に出る
- 閉じるときの動きは、対応したブラウザだけで付く

## 出典(2027-01-01 に確認)

- [HTML の popover](https://html.spec.whatwg.org/multipage/popover.html)、[Open UI Popover](https://open-ui.org/components/popover.research.explainer/)
- vhtml の `popover/spec.md`
- Modern Web Guidance の `viewport-aware-dropdowns`
