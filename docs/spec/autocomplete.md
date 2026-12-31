# Autocomplete

開いたままの一覧を、打った文字で絞り込んで選ぶ。操作や行き先を探す画面(コマンドパレット)に使う。

```tsx
<Dialog title="操作を探す">
  <Autocomplete
    label="操作"
    onSelect={run}
    options={[{ label: "予約を足す", reading: "よやくをたす", value: "add" }]}
  />
</Dialog>
```

欄に値を入れるなら [Combobox か FilterableSelect](./combobox.md) を使う。`Autocomplete` は、選んだことを知らせるだけで、欄の文字は変えない。

## 層

[Combobox](./combobox.md) と同じ `<smn-combobox>` に、一覧を出したままにする `inline` を足した。着手前は React だけで作るつもりだった。ふりがなと変換中の文字で探すこと、候補を移ることが `Combobox` と同じなので、そちらを使う。

React なしでは、`popover` の代わりに `data-list` を付ける。選ぶと `optionselect` が出る。

## キーボード

| キー | 動き |
|---|---|
| 文字 | 絞り込み、最初の候補に印を付ける |
| ↓、↑ | 候補を移る。端で回る |
| Enter | 印の付いた候補を選ぶ |
| ←、→、Home、End | 文字の間を移る |
| Esc | 何もしない。中に入れた Dialog が閉じる |

## 決めたこと

- 打つと、最初の候補に印を付ける。打ってすぐ Enter で選ぶのが、この部品の使い方だから。`Combobox` では、読んでいないものを入れてしまうので付けない
- 何も打たなければ、印を付けない。開いてすぐの Enter で、意図しない操作をしないため
- `description` は、名前と分けて読み上げる
- 件数と、見つからないことを読み上げる

## 制約

- 絞り込めるのは `Autocomplete` に渡した一覧だけ。React Aria のように、中に置いた `Menu` や `ListBox` を絞り込むことはできない
- 組に分けることはできない
- 候補をサーバーから取るときは `filter={false}` を付け、`options` を入れ替える
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- React Aria Components 1.23.0 の `Autocomplete`
- Modern Web Guidance の `ime-safe-enter-submit`
