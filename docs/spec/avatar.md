# Avatar

人を表す丸い画像。

```tsx
<Avatar name="高橋 結衣" src="/takahashi.webp" />
<Avatar decorative name="高橋 結衣" /> 高橋 結衣
```

標準の要素と、読み込みの失敗を覚える状態だけで作る。

## 決めたこと

- 名前は型で必須にする。隣に名前が書いてあるときは `decorative` を付け、2回読ませない
- 画像がないか、読み込めないときは、名前の最初の1文字を出す。日本の氏名は、姓の1文字で見分けることが多いため。英語の頭文字2つには分けない
- 1文字は、見た目の1文字で切る。絵文字や結合文字を途中で切らない
- React が動く前に失敗した画像も、動き始めた後に1文字へ替える

## 出典(2027-01-01 に確認)

- [Open UI の調査](https://open-ui.org/components/avatar.research/)
- [Intl.Segmenter](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter)。Baseline は 2024-04-16 から
