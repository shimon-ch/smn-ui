# Menu

ボタンから開く、操作の一覧。

```tsx
<MenuTrigger>
  <Button>ほかの操作</Button>
  <Menu>
    <MenuItem onClick={edit}>内容を変更する</MenuItem>
    <MenuSeparator />
    <MenuCheckboxItem checked={done} onCheckedChange={setDone}>済んだ予約も出す</MenuCheckboxItem>
    <MenuRadioGroup label="並び順" onValueChange={setOrder} value={order}>
      <MenuRadioItem value="time">時刻</MenuRadioItem>
      <MenuRadioItem value="name">名前</MenuRadioItem>
    </MenuRadioGroup>
    <MenuItem onClick={cancel} variant="danger">予約を取り消す</MenuItem>
  </Menu>
</MenuTrigger>
```

行き先の一覧には使わない。`Popover` の中にリンクを並べる。入力の候補から選ぶものは `Select` を使う。

React なしでも使える。

```html
<script type="module">import "@shimon-ch/smn-ui/elements/menu";</script>
<button id="b" popovertarget="m" aria-haspopup="menu">ほかの操作</button>
<smn-menu id="m" popover role="menu" tabindex="-1" aria-labelledby="b">
  <button role="menuitem" tabindex="-1">内容を変更する</button>
</smn-menu>
```

## 層

開け閉め、外を押して閉じること、置く場所は、Popover API と CSS が持つ。`<smn-menu>` は、項目の間の移動、文字での検索、選んだ後に閉じることを持つ。チェックの状態は React が持つ。

## キーボード

| キー | ボタンの上 | メニューの中 |
|---|---|---|
| Enter、Space | 開いて最初の項目へ | 選ぶ |
| ↓、↑ | 開いて最初か最後の項目へ | 隣へ移る。端で回る |
| Home、End | | 端へ移る |
| 文字 | | その文字で始まる項目へ移る。同じ文字を続けると順に回る |
| Esc | | 閉じて、ボタンへ戻る |
| Tab | | 閉じて、ボタンの次へ移る |

変換中のキーは、操作として扱わない。

## 決めたこと

- **使えない項目にも移れる。** あることと、今は使えないことに気づけるようにする。選んでも何も起きない
- マウスで開いたときは、項目を選んだ状態にしない。乗せるとフォーカスも移るので、選ばれて見えるのは1つだけになる
- 選ぶと閉じる。`MenuCheckboxItem` だけは、続けて選べるように開いたままにする
- 上にも下にも入りきらないときは、空いている高さに縮め、中を送れるようにする。Popover も同じ
- ボタンの `id` は、メニューの名前に使うので、部品が決める

## 制約

- **文字での検索は、打った文字がそのまま入る項目にしか効かない。** 漢字で始まる項目は、日本語入力を切り替えて漢字を打たないと見つからない。読みを渡す方法は、まだない
- 中に開くメニュー、メニューバー、右クリックのメニューは、まだない
- 「押したまま動かして、離して選ぶ」操作はできない
- JS が動く前は、開け閉めと、指やマウスで項目を押すことだけができる

## 出典(2027-01-01 に確認)

- [APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)、[Menu and Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [Open UI Menu Elements](https://open-ui.org/components/menu.explainer/)
- React Aria の `useMenuTrigger`、`useMenuItem`、Modern Web Guidance の `menu`
