# Sheet

画面の端から出す面。絞り込みの条件や、選んだものの詳しい情報など、後ろの画面に戻ることが前提の中身に使う。

```tsx
<DialogTrigger>
  <Button>絞り込む</Button>
  <Sheet placement="bottom" title="絞り込み">
    <RadioGroup label="駅からの距離" name="distance" options={distances} />
  </Sheet>
</DialogTrigger>
```

`placement` は `bottom`(既定)、`start`、`end`。左右でなく、文を書く向きで決める。すぐに答えが要る確認には `Dialog` を使う。

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 指で払うか、外を押して閉じる `swipeDismiss` |
| `react` | [Dialog](./dialog.md) と同じ |

中身は標準の `<dialog>` で、題、閉じるボタン、キーボード、フォーカスの戻り方は `Dialog` と同じ。

## 決めたこと

- **払う動きは、ブラウザのスクロールに任せる。** `<dialog>` を送れるようにし、面が見えなくなるところまで送られたら閉じる。指に遅れずに付いてきて、離した勢いも、途中で戻すことも、ブラウザの動きのままになる
- 払えるのは、指で操作する端末だけ。マウスのホイールで、うっかり閉じないようにする
- **払う以外の閉じ方を必ず残す。** 「閉じる」、Esc、外を押すことのどれでも閉じる(WCAG 2.2 の 2.5.7)
- `Dialog` と違い、外を押すと閉じる。書きかけの文を失うようなときは、`onCancel` で `preventDefault` を呼ぶ。払ったときも、外を押したときも、Esc でも呼ばれる
- 下から出すときだけ、上に短い線を出す。払えることの手がかりで、押せる部品ではない
- 出てくる動きは350ミリ秒。キーボードで開けたときと、動きを減らす設定のときは動かさない

## 制約

- 払っている間、後ろの幕は薄くならない。幕を動かすと、iPhone で端に明るい帯が出たため、`Dialog` と同じく動かさない
- 途中で止まる高さ(半分だけ開くなど)はない。要るなら、次に開く画面を分ける
- 中身が画面より長いときは、面の中を先頭まで送ってから、払える
- JS が動く前も、`command` を持つブラウザでは開け閉めできる。払うことと、外を押して閉じることは、JS が動いてから
- 払う動きは、Chromium に作った指の動きを送って確かめた。iPhone と Android の実機では、まだ確かめていない
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- React Aria Components 1.23.0 の `Sheet`
- Modern Web Guidance の `navigation-drawer`、`light-dismiss-a-dialog`、`prevent-page-scroll-under-modal-dialog`
- スキルの `gestures`。指に付いてくる間は動きを付けないこと、入ってきた向きに払うことに従った。ばねの動きと、速さの計算は、スクロールに任せたので要らない
- Open UI には、提案も調査もない
