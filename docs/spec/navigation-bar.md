# NavigationBar

サイトの主な行き先を並べる。

```tsx
<NavigationBar aria-label="メイン">
  <NavigationItem><a aria-current="page" href="/">予約</a></NavigationItem>
  <NavigationGroup label="設定">
    <NavigationItem><a href="/staff">担当</a></NavigationItem>
  </NavigationGroup>
</NavigationBar>
```

操作を並べるものには `MenuBar` か `Toolbar` を使う。リンクは利用者が書く。ルーターの `<Link>` も、`<a>` を出すものならそのまま入れられる。

## 層

標準だけで足りる。`<nav>`、`<ul>`、`popovertarget` を付けたボタンを出す。JS が動く前も、すべて使える。

## 決めたこと

- **`role="menu"` を使わない。** 行き先はリンクであって、アプリの操作でない。矢印キーで移らせず、Tab で順に移る。Open UI の提案も同じ考えで、メニューの提案から分けている
- `NavigationGroup` は、押すと開く。乗せただけでは開かない。通りすぎたときに開くと、下を隠して邪魔になる
- 今のページは、`aria-current="page"` を付けたリンクで示す。太さと下線で分かるようにする。開く一覧の中にあるときは、ボタンも同じ見た目にする
- ページを読み直さずに移るアプリのために、中のリンクを押すと一覧を閉じる。これだけは React が動いてから働く

## 制約

- 入りきらないときは折り返す。狭い画面で1つのボタンにまとめる形は、まだない
- 見出しや絵を並べた大きな一覧(メガメニュー)の見た目は、用意していない

## 出典(2027-01-01 に確認)

- [Open UI Navigation Bar](https://open-ui.org/components/navigation-bar.explainer/)。ごく初期の提案で、変わりうる
- [APG Disclosure Navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)
- Modern Web Guidance の `navbar`
