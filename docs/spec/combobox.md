# Combobox、FilterableSelect

文字を打って、候補を絞り込む。

```tsx
<FilterableSelect
  label="担当"
  name="staff"
  onValueChange={setStaff}
  options={[
    { value: "1", label: "高橋 結衣", reading: "たかはし ゆい" },
    { value: "2", label: "田中 健", reading: "たなか けん" },
  ]}
/>
<Combobox label="撮影の場所" name="place" options={[{ label: "神社", reading: "じんじゃ" }]} />
```

| 部品 | 使う場面 | 送る値 |
|---|---|---|
| `FilterableSelect` | 候補から必ず1つを選ぶ | 選んだ候補の `value` |
| `Combobox` | 自由に書けて、候補が助けになる | 欄の文字 |

候補が10くらいまでなら `Select` か `RadioGroup` を使う。打たずに選べる。

React なしでは、次のように書く。

```html
<script type="module">import "@shimon-ch/smn-ui/elements/combobox";</script>
<label for="c">撮影の場所</label>
<smn-combobox count-text="候補は{count}件">
  <input id="c" name="place" role="combobox" aria-controls="l" aria-autocomplete="list" autocomplete="off">
  <div popover="manual">
    <div role="listbox" id="l" aria-label="撮影の場所">
      <div role="option" data-reading="じんじゃ">神社</div>
    </div>
  </div>
  <span role="status"></span>
</smn-combobox>
```

候補から選ぶだけにするには、`restrict` と `<input type="hidden">` を足し、`role="option"` に `data-value` を書く。値が変わると `comboboxchange` が出る。今の値は `value` で読め、`setText(文字, 値)` で外から変えられる。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 表記の違いをなくして探す `matchesSearch` |
| `elements` | `<smn-combobox>`。一覧の開け閉め、絞り込み、候補の間の移動、件数の知らせ |
| `react` | 候補の生成、`id` の対応付け、制御された値の受け渡し |

標準の `<input list>` と `<datalist>` は、一覧の見た目を変えられず、ふりがなで探せない。Open UI の提案が実装されたら、置き換えられるかを見直す。

## キーボード

| キー | 動き |
|---|---|
| 文字 | 絞り込む |
| ↓、↑ | 開く。選んだものがあればそこから、なければ端から始める。端で回る |
| Alt + ↓、Alt + ↑ | 移らずに開く、閉じる |
| Enter | 今いる候補を選ぶ |
| Tab | 今いる候補を選んで、次の欄へ移る |
| Esc | 一覧を閉じる。`FilterableSelect` は、打ちかけの文字を元に戻す。Dialog は閉じない |
| ←、→、Home、End | 文字の間を移る |

フォーカスは欄に残し、今いる候補を `aria-activedescendant` で伝える。

## 日本語の入力

- **`reading` にふりがなを書くと、変換しなくても見つかる。** 「たかはし」でも「タカハシ」でも「高橋」が出る
- 全角と半角、大文字と小文字、カタカナとひらがな、空白の違いは無視する
- 変換中も絞り込む。ローマ字入力の途中の「たk」は「た」として探す。探すたびに候補が消えるのを防ぐ
- 変換中の Enter、Esc、矢印キーは、日本語入力に任せる。Safari は変換を決める Enter を、変換が終わった後に伝えることがある。`keyCode` の 229 で見分ける

## 決めたこと

- 欄に入っただけでは開かない。打つ、押す、矢印キーのどれかで開く。Tab で通りすぎるだけの人を邪魔しない
- 打っても、最初の候補を自動では選ばない。Enter で、読んでいないものを選んでしまうため
- `FilterableSelect` は、離れたときに候補と同じ文字なら選び、違えば前の値に戻す。空にすれば、選んでいない状態になる
- `FilterableSelect` で見つからないときは、その文を見せて読み上げる。`Combobox` では、候補がないことは誤りでないので、閉じるだけにする
- 件数は、打つ手が止まってから1回だけ知らせる
- 選んだことは、Apple の端末でだけ読み上げる。欄の文字が変わっても VoiceOver は読まず、ほかは自分で読むため。React Aria の `useComboBox` と同じ分け方で、実機ではまだ確かめていない
- **選んだ後で候補が入れ替わり、選んだものがなくなっても、文字と値を残す。** サーバーから候補を取り直すたびに、選択が消えないようにするため
- 選んだ値の候補がまだ届いていない間は、欄を空にして、値だけを送る。届いたら文字を出す
- 値を React が持ち、選んだことを断ると、欄は元の文字に戻る
- 開くボタンは Tab で止まらない。キーボードでは矢印キーで開ける

## 制約

- JS が動く前は、`Combobox` はただの入力欄になる。`FilterableSelect` は選べない
- `label` が同じ候補を2つ入れられない。欄の文字から値を決めるため
- 複数を選ぶこと、候補の組分け、使えない候補、候補の中の補足の文は、まだない
- 候補をサーバーから取るときは `filter={false}` を付け、`options` を入れ替える。待っている間の表示はない
- 数千件を入れると遅くなる。測っていない

## 出典(2027-01-01 に確認)

- [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
- [Open UI Combobox](https://open-ui.org/components/combobox.explainer/)
- React Aria の `useComboBox`
- Modern Web Guidance の `ime-safe-enter-submit`、[WebKit の不具合 165004](https://bugs.webkit.org/show_bug.cgi?id=165004)
