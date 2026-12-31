# Icon、Image

```tsx
<Icon><path d="M5 13l4 4L19 7" /></Icon>
<Image alt="着物を着た3歳の子ども" height={800} src="/753.webp" width={1200} />
```

`Icon` は 24×24 の線を描く `<svg>`、`Image` は幅に合わせて縮む `<img>` を返すだけ。アイコンの絵は持たない。

## 決めたこと

- `Icon` は、書かなければ読み上げない。隣に文がないときだけ `label` を書く
- `Image` の `alt`、`width`、`height` は型で必須にする。`alt` を忘れるとファイル名が読まれ、大きさを忘れると、読み込んだときに下のものが動くため
- `loading` と `fetchPriority` は決めない。最初に見える画像を遅らせると表示が遅くなり、どれが最初に見えるかは部品には分からないため

## 出典(2027-01-01 に確認)

- Open UI の [Icon](https://open-ui.org/components/icon.research/) と [Image](https://open-ui.org/components/image.research/) の調査
- [HTML の仕様 img](https://html.spec.whatwg.org/multipage/embedded-content.html#the-img-element)
