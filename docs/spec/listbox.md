# ListBox

開いたままの一覧から選ぶ。

```tsx
<ListBox aria-label="撮影の種類" name="kind" onValueChange={setKind} selection="single" value={kind}>
  <ListBoxGroup label="記念日">
    <ListBoxOption value="753">七五三</ListBoxOption>
    <ListBoxOption description="前撮りもできます" value="adult">成人式</ListBoxOption>
  </ListBoxGroup>
</ListBox>
```

`selection="multiple"` なら、`value` と `onValueChange` は配列になる。

## どれを使うか

| すること | 部品 |
|---|---|
| 5個くらいまでから1つ | `RadioGroup` |
| いくつも選ぶ。フォームの中 | `CheckboxGroup` |
| 1つ選び、選んだ後は畳んでよい | `Select`、多ければ `FilterableSelect` |
| 選びながら、横に結果を出す | ListBox |
| 行の中にボタンやリンクがある | `GridList` |

`role="option"` の中のボタンは、スクリーンリーダーから見えなくなる。だから ListBox の中には置かない。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `rovingFocus`(移る)、`selectable`(選ぶ)、`keepFocus`(消えても迷わない) |
| `elements` | `<smn-listbox>`。変わる前に、取り消せる `itemselect` を出す |
| `react` | 選んだ値、名前と役割、フォームで送る値 |

React なしでは、`role="option"` と `data-value` を持つ要素を中に置く。

## キーボード

| キー | 動き |
|---|---|
| Tab | 選んだものに入る。なければ最後にいたもの、それもなければ最初。次の Tab で外へ出る |
| ↑、↓、Home、End | 移る。端で止まる |
| 文字 | その文字で始まるものへ移る |
| Space、Enter | 選ぶ。複数なら、選ぶのとやめるのを入れ替える |
| Shift + ↑、↓ | 続けて選ぶ(複数のとき) |
| Ctrl か ⌘ + A | すべて選ぶ。すべて選んであれば、やめる(複数のとき) |

Shift を押しながら押すと、前に選んだところから続けて選ぶ。

## 決めたこと

- 移るだけでは選ばない。選ぶたびに結果を読み込む画面で、通り過ぎるたびに読み込まないため
- 複数を選ぶとき、Ctrl や ⌘ を押し続けなくてよい。APG が勧める方
- 選べないものにも移れる。何があって、なぜ選べないかを読めるようにするため
- 1つを選ぶときは、選び直せるが、やめることはできない。やめる必要があれば「指定しない」を置く
- 複数を選べることは、箱の形の印で示す
- すべて選ぶ、すべてやめるは、見えていて選べるものにだけ効く。選べないものや、畳んだ中のものは、選んであれば残す
- 絞り込んで一覧から外したものも、選んだまま残る。見えないものの選択を、黙って消さないため
- フォームを最初に戻すと、`defaultValue` に戻る。値を React が持つときは戻さない

## 制約

- 何千件も並べると、描くのに時間がかかる。`Virtualizer` を使う
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [APG Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
- React Aria Components の `ListBox`
