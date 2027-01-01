# DatePicker、DateField、DateRangePicker、Calendar、RangeCalendar

日付を入れる。

| 部品 | 使うとき |
|---|---|
| `DateField` | 決まっている日付を打つ。生年月日、証明書の日付など |
| `DatePicker` | 近い日を、曜日や空きを見ながら選ぶ。打つこともできる |
| `DateRangePicker` | 始まりと終わりの日を選ぶ |
| `Calendar`、`RangeCalendar` | 開いたままの月の表を画面に置く |

```tsx
<DatePicker label="利用日" min="2027-01-05" name="date" onValueChange={setDate} value={date} />
<DateField autoComplete="bday" label="生年月日" name="birthday" />
<DateRangePicker endName="to" label="滞在する日" startName="from" />
```

値は「2027-01-05」の形の文字で渡す。`Date` を使わないのは、時差で日がずれるため。空か、日付と読めないときは `""` になる。

React なしでは、打つ部分だけを使える。

```html
<script type="module">import "@shimon-ch/smn-ui/elements/date-field";</script>
<fieldset>
  <legend>利用日</legend>
  <smn-date-field incomplete-text="年、月、日をすべて入れてください" invalid-text="ある日付を入れてください">
    <label><input data-part="year" inputmode="numeric" /> 年</label>
    <label><input data-part="month" inputmode="numeric" /> 月</label>
    <label><input data-part="day" inputmode="numeric" /> 日</label>
    <input type="hidden" name="date" />
    <div data-reading role="status"></div>
  </smn-date-field>
</fieldset>
```

## 層

| 層 | 受け持つこと |
|---|---|
| `aria` | 日付の計算、和暦の読み取り、押したキーで移る先の日 |
| `elements` | `<smn-date-field>`。3つの欄を1つの日付として読み、確かめ、直し方を伝えること |
| `react` | ラベルとの対応付け、月の表 |

月の表は React だけで作る。どの日を並べるかも、どの日を選べるかも、アプリの状態から決まるため。React なしで使える表は持たない。

標準の `<input type="date">` は使わない。デジタル庁デザインシステムは、支援技術での使いにくさを理由に、年月日の3つの欄を勧めている。和暦と全角も受け取れない。

## 打つ欄

- 全角の数字も受け取る。欄を出たときに半角へそろえる
- 年は、西暦4桁か、「令和9」「R9」「平成元年」を受け取る。2桁の数字だけでは、どの元号か決められないので読まない
- 読めた日付を、曜日と和暦を添えて下に出す。打ち間違いに自分で気づけるようにするため
- 次の欄へ、勝手にフォーカスを移さない。打ち直すときに、思わぬ欄へ飛ぶため
- 途中までの日付、ない日付、範囲の外の日付は、3つの欄から出たときに直し方を出す。打っている間は出さない。どの場合も、フォームは送れない
- 読めない日付が残っている間は、3つの欄を `aria-invalid="true"` にする。`Form` は、送ったときに、そこへ移る
- React が動く前に打った日付も、消さずに受け取る

## カレンダーのキーボード

APG の Date Picker Dialog に従う。

| キー | 動き |
|---|---|
| ←、→ | 前の日、次の日。右から左に書く向きでは逆になる |
| ↑、↓ | 前の週、次の週の同じ曜日 |
| Home、End | 週の始まり、終わり |
| PageUp、PageDown | 前の月、次の月。Shift を足すと1年 |
| Enter、Space | 選ぶ。DatePicker では閉じて、開いたボタンへ戻る |
| Esc | 閉じる。期間の片方だけを選んだ後は、まず選びかけをやめる |

移った先の月に同じ日がなければ、月の最後の日へ移る。

## 読み上げ

- 日のボタンの名前は「今日、1月5日火曜日、選択中」。期間の端では「開始日」「終了日」を足す
- 月を移すと「2027年2月」と伝える。開いただけでは伝えない
- 選べない日にもフォーカスできる。飛ばすと、何日が選べないのかを知る方法がなくなるため

## 決めたこと

- 週は日曜日から始める。`firstDay={1}` で月曜日にできる
- 土曜日と日曜日に色を付けない。祝日は持っていない。色だけで休みを表すと、色で分からない人に伝わらない。休みの日は `isDateUnavailable` で渡し、補足の文でも説明する
- 前後の月の日は出さない。同じ日が2つの月に出ると、どちらを選んだか迷うため
- 月によって週の数が変わっても、高さを変えない。下のボタンが動かないようにするため
- 年は、見ている年の前後10年から選ぶ。離れた年は打つほうが早い。生年月日にカレンダーを出さないのも同じ理由
- `locale` が日本語のときだけ、和暦を添える。ほかの言葉では、曜日だけを添える
- 時刻は標準の `<input type="time">` のまま。[TimeField](./time-field.md)

## 制約

- 祝日を知らない
- 明治より前の年は、和暦では読めない。西暦では1000年から
- 元号の始まる年は、読み取りで区切らない。「昭和70」は1995年になり、下に「平成7年」と出る
- `isDateUnavailable` の日も、打てば入る。受け取った値を確かめて、`error` で伝える
- JS が動かないと、送る値は空になる
- 読めない日付は、空として届く。`noValidate` のフォームで必須でないときは、`event.currentTarget.checkValidity()` を見ないと、空なのか読めないのか分からない
- 年、月、日の欄の順は変えられない。文と月の表は、`locale` と、文を渡すプロパティで、ほかの言葉にできる

## 確かめたこと(2027-01-01)

Chromium 161、Firefox 162、WebKit 27.2 で、テストと、320px の幅、長い文、暗い配色での見た目。

まだのもの: スクリーンリーダー、実機、実物の Safari、実際の日本語入力。

## 出典(2027-01-01 に確認)

- [APG Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)
- [Open UI の調査](https://open-ui.org/components/datepicker.research/)。提案はまだない
- [デジタル庁デザインシステム 日付ピッカー](https://design.digital.go.jp/dads/components/date-picker/)。3つの欄、`autocomplete`、自動でフォーカスを移さないこと
- React Aria の `useCalendar`、`useCalendarGrid`、`useDatePicker`
