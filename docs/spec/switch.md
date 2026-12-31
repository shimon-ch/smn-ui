# Switch

設定を、その場で入れるか切る。

```tsx
<Switch checked={notify} description="前日の18時に届きます" onChange={save}>お知らせを送る</Switch>
```

## 層

標準の `<input type="checkbox" role="switch">` を使う。Space とフォームへの参加はブラウザが持つ。`role="switch"` を知らない環境でも、チェックボックスとして動く。

## 決めたこと

- **切り替えると、すぐに効くものに使う。** 「保存」や「送信」を押すまで効かないものは `Checkbox` を使う。そのため `required` は型で書けない
- 文は、入れたときに何が起きるかを書く。状態で変えない
- 入りと切りは、色に加えて、つまみの位置で示す
- つまみが動くのは、押したときだけ。キーボードで切り替えたときと、動きを減らす設定では動かさない

## 制約

- 標準の `switch` 属性は使わない。Safari 17.4 以降にしかない(Open UI で検討中)
- 切り替えた後の保存に失敗したら、使う側が `checked` を戻し、理由を伝える

## 出典(2027-01-01 に確認)

- [APG Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)
- [Open UI Switch](https://open-ui.org/components/switch.explainer/)
- Modern Web Guidance の `switch`
