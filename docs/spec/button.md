# Button、IconButton

```tsx
<Button variant="main">登録する</Button>
<IconButton label="予約を追加"><PlusIcon /></IconButton>
```

## 層

標準の `<button>` をそのまま使う。

## 決めたこと

- `type` の既定は `button`。HTML の既定(`submit`)だと、フォームの中で意図せず送信する
- **`IconButton` は `label` を必須にし、同じ文を Tooltip でも見せる。** 絵の意味を、読み上げを使わない人にも伝えるため。同じ文を2回読ませないように、Tooltip は説明として結び付けない
- `disabled` は薄くせず、枠を破線にする。文字のコントラストは保つ

## 制約

- `disabled` のボタンにはフォーカスが移らず、理由も伝えられない。できるだけ押せるままにして、押したときに理由を示す
- `IconButton` を `TooltipTrigger` に入れても、見えるのは `label` だけになる

## 出典(2027-01-01 に確認)

- [HTML の button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)
- Modern Web Guidance の `tooltip`(名前と同じ文を説明にしない)
