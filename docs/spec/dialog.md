# Dialog

後ろの画面を止めて、確かめるか、短く入力してもらう。

```tsx
<DialogTrigger>
  <Button variant="danger">予約を取り消す</Button>
  <Dialog
    actions={
      <>
        <DialogClose>取り消さない</DialogClose>
        <DialogClose onClick={remove} variant="danger">取り消す</DialogClose>
      </>
    }
    alert
    title="予約を取り消しますか"
  >
    <p>お客様への連絡は届きません。</p>
  </Dialog>
</DialogTrigger>
```

ボタン以外から開くときは、`open` を渡し、`onClose` で `false` に戻す。

## 層

標準の `<dialog>` を使う。開くのは `command="show-modal"`、閉じるのは `command="close"`。後ろを操作できなくすること、Esc、フォーカスを戻すことは、ブラウザが持つ。React は、`id` の対応付けと `open` の受け渡しだけを持つ。

## キーボード

| キー | 動き |
|---|---|
| Tab、Shift + Tab | 中を移る。端まで行くとブラウザの画面へ出る。後ろのページには移らない |
| Esc | 閉じて、開いたボタンへ戻る |

APG は、Tab が中だけを回ることを求める。ブラウザの画面へ出られるのは標準の `<dialog>` の振る舞いで、そのままにする。

## 決めたこと

- **題は必須。** ダイアログの名前になる。`<h2>` にせず `role="heading"` にするのは、ページが `h2` に付けた余白を入れないため
- **閉じるボタンを必ず出す。** `actions` を書かなければ「閉じる」が出る。書いたときに `DialogClose` があるかは、確かめていない
- 開いたときは、中で最初に押せるものにフォーカスが当たる。取り消せない操作では、安全なほうを先に置く
- `alert` は、すぐに答えが要る確認に使う。題に続けて本文も読まれる
- 文が長いときも、ボタンは下に見えたまま残し、文は頭から見せる。読ませることが目的なら `focusTitle` を使い、フォーカスも題に当てる
- 外側を押しても閉じない。入力した内容を失うため。閉じてよいときは `closedby="any"` を渡す
- キーボードで開け閉めしたときは動かさない。背景の幕は、いつも動かさない(vhtml の決定記録 0046。iPhone で端に明るい帯が出た)

## 制約

- 指で操作する端末では、開いている間、ページのスクロールを止める。マウスの端末では、止めるとスクロールバーが消えてページがずれるので、止めない。代わりに、背景の上でのスクロールを `overscroll-behavior` で後ろに伝えない。Safari で効くかは、確かめていない
- `actions` の先頭に安全なほうを置いても、本文にリンクや入力欄があれば、そちらに先に当たる
- JS が動く前も、`command` を持つブラウザ(2025-12 に Baseline)では開け閉めできる。それより古いブラウザでは、`open` を渡す使い方だけが動く

## 出典(2027-01-01 に確認)

- [APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[Alert Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
- Modern Web Guidance の `dialog`、`prevent-page-scroll-under-modal-dialog`
- デジタル庁デザインシステム React 版の `ModalDialog`
- vhtml の `dialog` の仕様
