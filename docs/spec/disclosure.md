# Disclosure、Accordion

見出しを押して、内容を開け閉めする。`Accordion` は、`Disclosure` を並べて名前を付けたもの。

```tsx
<Accordion aria-label="よくある質問">
  <Disclosure summary="駐車場はありますか">
    <p>店の前に2台分あります。</p>
  </Disclosure>
</Accordion>
```

## 層

標準の `<details>` と `<summary>` だけで足りる。JavaScript は持たない。`exclusive` は、`<details name>` に同じ名前を渡す。

## 操作

Enter と Space で開け閉めし、Tab で次へ移る。矢印キーは足さない。長い内容を、矢印キーでスクロールする人がいるため。

## 決めたこと

- **`exclusive` は既定にしない。** 見比べられなくなり、開いた拍子にほかの内容が動くため
- **印は文のすぐ前に置く。** 右端に離すと、拡大して見る人が気づきにくい。デジタル庁の部品も前に置いている
- `open` を渡すと、最初から開く。その後の開け閉めはブラウザが持つ。知りたいときは `onToggle` を使う

## 制約

- **`summary` に見出し要素を入れても、見出しとして読まれないことがある。** JAWS と TalkBack は、中の見出しを落とす(Modern Web Guidance による。自分では確かめていない)。APG の Accordion は見出しを求めるので、そこは満たさない。項目を見出しで移動させたいページには使わない
- 高さの動きは Chromium だけで付く。ほかはすぐに開く

## 出典(2027-01-01 に確認)

- [Open UI Exclusive Accordion](https://open-ui.org/components/accordion.explainer/)
- APG の [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) と [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)
- デジタル庁デザインシステム React 版の `Accordion`
- vhtml の `accordion/spec.md`、Modern Web Guidance の `accordion`
