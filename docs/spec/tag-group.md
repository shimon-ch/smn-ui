# TagGroup、TokenField

TagGroup は、選んだ条件や宛先を並べ、1つずつ外せるようにする。TokenField は、言葉をいくつも入れる欄。

```tsx
<TagGroup aria-label="絞り込み" items={[{ value: "tokyo", label: "東京" }]} onRemove={remove} />

<TokenField description="Enter か「、」で1つずつ決まります" label="タグ" name="tag" />
```

外せない札は `Tag` を `List` に入れる。押して選ぶ札は `ToggleButtonGroup` を使う。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | `tokenInput`。打った文字を言葉に分ける。`keepFocus` |
| `elements` | `<smn-tag-group>`。Tab で止まる場所を1つにし、外そうとしたら `tagremove` を出す |
| `react` | 札の一覧、フォームで送る値 |

## キーボード

| キー | 動き |
|---|---|
| Tab | 札の並びに入る。次の Tab で外へ出る |
| ←、→、Home、End | 札を移る |
| Delete、Backspace、Enter、Space | 外す |
| Enter、「、」「,」「;」(欄の中) | 打った言葉を決める |
| Backspace(空の欄の中) | 最後の札へ移る。もう一度押すと外れる |

## 決めたこと

- 日本語入力のまま打てる「、」と「；」でも区切る。変換を決める Enter では決めない
- 表や文章を貼ると、改行と区切りの文字で分ける。同じ言葉は1つにする
- 打ったまま次の欄へ移ったら、その言葉も入れる。打ったのに送られていない、ということをなくすため
- 空の欄で Backspace を押しても、すぐには消さない。押し続けて、入れた言葉をなくすのを防ぐ
- TokenField は、フォームを最初に戻すと `defaultValue` に戻る。値を React が持つときは戻さない
- 外すボタンの名前は「東京を外す」のように、何を外すかまで言う
- TokenField は、言葉が入ったことを「至急を入れました」と読み上げる。欄が空になるだけでは、入ったのか消えたのか分からない。もう入っている言葉のときも、そう伝える
- 札が消えたら、隣の札へ移る。すべて消えたら、TokenField では欄へ、TagGroup では `emptyFocus` に書いた要素へ移る

## 制約

- React Aria の `TokenField` は、文章の途中に札を入れられる。こちらは、札を欄の上に並べるだけにした。文章に混ぜるには `contenteditable` が要り、日本語入力と読み上げの両方で確かめることが多い
- React Aria の `TagGroup` は grid として伝える。こちらは、ボタンの並んだ一覧として伝える。できることが、外すことだけなので
- 区切りの文字を、言葉の中に入れられない
- 実際の日本語入力と、スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- React Aria Components の `TagGroup`、`TokenField`
- [APG Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
