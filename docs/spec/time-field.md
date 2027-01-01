# TimeField

時刻を入れる。

```tsx
<TimeField label="開始時刻" max="18:00" min="09:00" name="start" />
```

標準の `<input type="time">` に、ラベルと補足と誤りの文を対応付けるだけ。Web Component は作らない。値は「09:30」の形。

## 決めたこと

- 12時間か24時間かは、使う人のブラウザの設定で決まる。部品からは変えられない
- 決まった枠から選ぶときは、`Select` か `RadioGroup` を使う
- WebKit は、日付と時刻の欄を `:focus-visible` にしない。輪が出るように、`:focus` でも囲む(WebKit 27.2 で確かめた)

## 制約

- 標準の欄は、全角の数字を受け取らないことがある。試していない
- 見た目と、開く一覧は、ブラウザと OS で違う

## 出典(2027-01-01 に確認)

- [HTML の仕様 時刻の状態](https://html.spec.whatwg.org/multipage/input.html#time-state-(type=time))
- React Aria の `TimeField`。欄を分けて自前で作っている。標準で足りない場面が出たら見直す
