# Badge、Tag

短い文を添える。`Badge` は状態や件数、`Tag` は分類や属性。どちらも押せない。選んだり消したりするものは `TagGroup` を使う。

```tsx
<Badge tone="success">確認済み</Badge>
<Tag>家族写真</Tag>
```

標準の `<span>` を返すだけ。

## 決めたこと

- 色だけで意味を伝えない。件数だけを出すときも「3」でなく「3件」と書く。読み上げると、何の数か分からないため
- `Tag` は枠線、`Badge` は地の色で分ける

## 出典(2027-01-01 に確認)

- Open UI の [Badge](https://open-ui.org/components/badge.research/) と [Tag](https://open-ui.org/components/tag.research/) の調査
