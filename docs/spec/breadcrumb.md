# Breadcrumb

今のページが、サイトのどこにあるかを示す。

```tsx
<Breadcrumb>
  <BreadcrumbItem><a href="/">ホーム</a></BreadcrumbItem>
  <BreadcrumbItem><a href="/reservations">予約の一覧</a></BreadcrumbItem>
  <BreadcrumbItem current>高橋 結衣さんの予約</BreadcrumbItem>
</Breadcrumb>
```

## 層

標準だけで足りる。`<nav>` と `<ol>` を出す。

## 決めたこと

- 名前は「現在の場所」。`aria-label` で変えられる
- 区切りの矢印は CSS で描き、読み上げない
- 今のページは、リンクにせず文字で書く。同じページを読み直しても役に立たない。APG はリンクでなくてもよいとし、デジタル庁デザインシステムも文字にしている
- 長いときは折り返す。途中を「…」にまとめると、開くまで場所が分からない

## 出典(2027-01-01 に確認)

- [APG Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)、[Open UI Breadcrumb](https://open-ui.org/components/breadcrumb/)
- デジタル庁デザインシステム React 版の `Breadcrumbs`、Modern Web Guidance の `breadcrumbs`
