# Text、Heading、Link、List、Keyboard、Separator

文を組む。どれも、標準の要素に見た目を付けて返すだけ。

| 部品 | 要素 |
|---|---|
| `Text` | `<p>` |
| `Heading` | `<h1>` から `<h6>` |
| `Link` | `<a>` |
| `List` | `<ul>`、`<ol>` |
| `Keyboard` | `<kbd>` |
| `Separator` | `<hr>` |

```tsx
<Heading level={2}>取り消しについて</Heading>
<Text>前日の18時まで、無料で取り消せます。</Text>
<Link href="https://example.com/terms" target="_blank">利用規約</Link>
<List ordered><li>日にちを選ぶ</li><li>名前を入れる</li></List>
```

## 決めたこと

- `Heading` の `level` は型で必須にする。深さは、大きさでなく前の見出しとの関係で決める。大きさだけを変えたいときは `size`
- 本文は 16px、行の高さは 1.7 倍。日本語は字の画数が多く、欧文より行の間を広くとるため。下限は 1.5 倍
- 斜体を使わない。日本語の書体には斜体がなく、機械で傾けると読みにくいため
- `Link` は下線を付ける。色だけでは、見分けられない人がいる
- `target="_blank"` のリンクには、新しいタブで開くことを示すアイコンと読み上げの文を足す
- `List` の `marker="none"` には `role="list"` を付ける。Safari は、印を消した一覧を、一覧として読み上げないため

## 出典(2027-01-01 に確認)

- Open UI の [Text](https://open-ui.org/components/text.research/) と [List](https://open-ui.org/components/list.research/) の調査
- React Aria Components の `Heading`、`Link`、`Keyboard`、`Separator`
- デジタル庁デザインシステムの[タイポグラフィ](https://design.digital.go.jp/dads/foundations/typography/)。行の高さの考え方
