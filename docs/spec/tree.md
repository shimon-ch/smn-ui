# Tree、NavigationTree

入れ子になったものを、開け閉めしながら見る。

```tsx
<Tree aria-label="店の場所" onValueChange={setShop} selection="single" value={shop}>
  <TreeItem label="関東" value="kanto">
    <TreeItem label="渋谷" value="shibuya" />
  </TreeItem>
</Tree>

<NavigationTree aria-label="説明書">
  <NavigationTreeItem><a aria-current="page" href="/start">はじめに</a></NavigationTreeItem>
  <NavigationTreeGroup defaultOpen label="部品">…</NavigationTreeGroup>
</NavigationTree>
```

ページへ移るなら `NavigationTree`、画面の中で選ぶなら `Tree`。リンクを `role="tree"` に入れると、新しいタブで開く操作や、リンクの一覧から探す操作が使えなくなる。`NavigationTree` は、リンクと `<details>` を並べるだけにした。JS も要らない。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `ListBox` と同じ |
| `elements` | `<smn-tree>`。開け閉めする前に、取り消せる `treetoggle` を出す |
| `react` | 開いている項目と選んだ項目、深さ(`aria-level`) |

React なしでは、`role="treeitem"` のすぐ後ろに、子を入れた `data-tree-group` の要素を置く。

## Tree のキーボード

| キー | 動き |
|---|---|
| Tab | 選んだ項目か、最後にいた項目に入る。次の Tab で外へ出る |
| ↑、↓、Home、End | 見えている項目を移る |
| → | 閉じていれば開く。開いていれば、最初の子へ移る |
| ← | 開いていれば閉じる。閉じていれば、親へ移る |
| Space | 選ぶ |
| Enter | 選ぶ。選ばない木では、開け閉めする |

右から左に書く向きでは、→ と ← が逆になる。

## 決めたこと

- 項目の中に子を入れず、隣に置く。中に入れると、子の名前まで親の名前に混ざる。深さは `aria-level` で伝える
- 選べる木では、印を押すと開け閉めし、名前を押すと選ぶ。選ばない木では、行のどこを押しても開け閉めする
- 中にいるまま親を閉じたら、親へ移る
- 閉じた枝の中で選んでいた項目も、選んだまま残る。1つを選ぶ木でほかを選ぶと、外れる

## 制約

- APG が任意としている `*`(同じ段をすべて開く)はない。React が開閉を持つので、一度にいくつも変える知らせが要る。要る場面が出たら足す
- 項目の中にボタンは置けない。要るなら `GridList` を使う
- `NavigationTree` で今いるページを含む組は、使う側が `defaultOpen` で開く
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [APG Tree View](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)
- React Aria Components の `Tree`、`NavigationTree`
