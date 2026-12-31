# Wizard

長い入力を、順に進む段階に分ける。

```tsx
<Wizard aria-label="撮影の予約" steps={[{ label: "日にち", value: "date" }, { label: "確認", value: "check" }]}>
  <WizardPanel onSubmit={keep} value="date">
    <DateField label="希望の日" name="date" required />
    <WizardNext />
  </WizardPanel>
  <WizardPanel action={send} value="check">
    <WizardPrevious />
    <WizardNext>予約する</WizardNext>
  </WizardPanel>
</Wizard>
```

欄が1画面に収まるなら、分けずに1つの `Form` にする。

## 層

どの段階にいるかは、アプリの状態なので React が持つ。段階の表示は [ProgressList](./progress.md)、段階1つは [Form](./form.md)、進むボタンは `type="submit"`。

## 決めたこと

- **段階1つを、1つの `<form>` にする。** 欄の確かめと、Enter で進むことを、ブラウザに任せられる。前の段階の誤りで、今の段階が止まることもない
- 送ると次へ進む。`onSubmit` で `preventDefault` を呼ぶと、進まない。サーバーに確かめてから進むときは、`value` を持って自分で進める
- **段階が変わると、その段階の頭へフォーカスを移す。** 「3段階中2、連絡先」と読まれ、画面が変わったことに気づける
- 済んだ段階は、段階の表示から押して戻れる。先の段階へは飛べない
- 前の段階に入れた値は、残っている。戻っても打ち直さなくてよい(WCAG 2.2 の 3.3.7)
- 今どこにいるかは、番号と `aria-current="step"` で伝える。色だけにしない

## 制約

- 段階ごとに別の `<form>` なので、まとめて1つのフォームとしては送れない。`onSubmit` で値を受け取り、最後にまとめて送る
- ブラウザの「戻る」では、段階を戻らない。URL に段階を持つなら、`value` と `onValueChange` で結び付ける
- 途中で閉じると、入れた値は消える。残すかどうかは、使う側が決める
- 答えで段階が変わるときは、`steps` と `WizardPanel` の両方を変える
- JS が動く前は、最初の段階だけが見える。送ると、その段階の `action` に送られる
- スクリーンリーダーの実機では、まだ確かめていない

## 出典(2027-01-01 に確認)

- [WCAG 2.2 の 3.3.7 Redundant Entry](https://www.w3.org/TR/WCAG22/#redundant-entry)
- React Aria Components 1.23.0 の `Wizard`
- Open UI には、提案も調査もない
