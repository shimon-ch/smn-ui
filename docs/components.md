# 作る部品

[Open UI](https://open-ui.org/) にあるものを先に、次に [React Aria Components](https://react-aria.adobe.com/) にだけあるものを作る。2026-12-31 に、Open UI のリポジトリ(340ac5b)と `react-aria-components` 1.23.0 の型定義から拾った。

「層」は、着手前の見込み。`標準` は、標準の要素と CSS に React の薄い部品を足すもの。`WC` は、Web Component を足すもの。`React` は、React だけで持つもの。部品ごとの仕様(`docs/spec/`)で確定する。名前にリンクがあるものは、作った。

## 1. Open UI にあるもの

卒業した提案(標準になったか、標準化が固まったもの)から始める。

| 部品 | Open UI の状態 | 層 | 補足 |
|---|---|---|---|
| [Accordion、Disclosure](./spec/disclosure.md) | 卒業 | 標準 | `<details name>` |
| [Popover](./spec/popover.md) | 卒業 | 標準 | Popover API |
| [Tooltip](./spec/tooltip.md) | 卒業(interest invokers、`popover=hint`) | WC | `interestfor` は Chromium だけ(2026-12-31) |
| [Select](./spec/select.md) | 卒業 | 標準 | 一覧の見た目を変える機能は Firefox が未対応(2026-12-31)。未対応では標準の `<select>` |
| [Dialog](./spec/dialog.md) | 調査 | 標準 | `<dialog>` と Invoker Commands |
| [Button](./spec/button.md) | 調査 | 標準 | |
| [ToggleButton](./spec/toggle-button.md) | 休止(Press Buttons) | 標準 | `aria-pressed`。状態は React |
| [TextField](./spec/text-field.md) | 検討中(Richer Text Fields) | 標準 | |
| [NumberField](./spec/number-field.md) | 調査 | WC | 全角数字の入力を扱う |
| [Checkbox](./spec/checkbox.md) | 休止 | 標準 | |
| [RadioGroup](./spec/radio-group.md) | 調査 | 標準 | |
| [Switch](./spec/switch.md) | 検討中 | 標準 | `<input type="checkbox" role="switch">` |
| [Slider、RangeSlider](./spec/slider.md) | 検討中(Enhanced Range Input) | 標準 | つまみ 2 つは、標準のつまみを重ねる |
| [FileField](./spec/file-field.md) | 休止 | 標準 | |
| [Tabs](./spec/tabs.md) | 草案 | WC | `focusgroup` は Chromium だけ(2026-12-31) |
| [Toolbar](./spec/toolbar.md) | 検討中 | WC | 同上 |
| [Menu](./spec/menu.md) | 検討中 | WC | |
| [Submenu、MenuBar](./spec/menu.md) | 検討中(Menu Elements) | WC | Menu の中に開くものと、横に並べるもの |
| [Combobox、FilterableSelect](./spec/combobox.md) | 検討中 | WC | 日本語入力の変換中の操作に注意する |
| [NavigationBar](./spec/navigation-bar.md) | 検討中 | 標準 | |
| [Breadcrumb](./spec/breadcrumb.md) | 休止 | 標準 | |
| [Carousel](./spec/carousel.md) | 調査 | WC | |
| [DatePicker](./spec/date-picker.md) | 調査 | WC | 打つ欄は WC、月の表は React |
| [Toast](./spec/toast.md) | 調査 | WC | 出す、消すの管理は React |
| [Alert](./spec/alert.md) | 調査 | 標準 | |
| [Avatar](./spec/avatar.md) | 調査 | 標準 | |
| [Badge、Tag](./spec/badge.md) | 調査 | 標準 | 選べる札は TagGroup |
| [Card](./spec/card.md) | 調査 | 標準 | |
| [Icon、Image](./spec/image.md) | 調査 | 標準 | アイコンの絵は持たない |
| [Skeleton](./spec/skeleton.md) | 調査 | 標準 | |
| [Table](./spec/table.md) | 草案 | 標準 | 読むための表。セルを移る表にはしない |
| [Text、List](./spec/text.md) | 調査 | 標準 | |

Flex は作らない。CSS の `display: flex` そのもので、部品にして足せるものがないため。

## 2. React Aria Components にだけあるもの

| 部品 | 層 | 補足 |
|---|---|---|
| [Link、Heading、Keyboard、Separator](./spec/text.md) | 標準 | |
| [Form、Label、FieldError、Group](./spec/form.md) | 標準 | |
| [TextArea](./spec/text-field.md)、[SearchField](./spec/search-field.md) | 標準 | |
| [Meter、ProgressBar、ProgressList](./spec/progress.md) | 標準 | `<meter>`、`<progress>` |
| [ListBox](./spec/listbox.md)、[GridList](./spec/grid-list.md) | WC | |
| [TagGroup、TokenField](./spec/tag-group.md) | WC | |
| [CheckboxGroup](./spec/checkbox.md) | 標準 | `<fieldset>` と `<legend>` |
| [PreviewTrigger、PopoverClose](./spec/popover.md) | 標準 | リンクの先を少し見せる。`interestfor` |
| [ToggleButtonGroup](./spec/toggle-button-group.md) | 標準 | `<input type="radio">` と `<input type="checkbox">` |
| [Calendar、RangeCalendar](./spec/date-picker.md) | React | どの日を並べ、選べるかが、アプリの状態で決まる |
| [DateField、DateRangePicker](./spec/date-picker.md) | WC | |
| [TimeField](./spec/time-field.md) | 標準 | `<input type="time">` |
| [Tree](./spec/tree.md) | WC | |
| [NavigationTree](./spec/tree.md) | 標準 | リンクと `<details>` |
| [Sheet](./spec/sheet.md) | 標準 | `<dialog>`。払う動きは、標準のスクロール |
| [DropZone](./spec/drop-zone.md) | 標準 | `<input type="file">` |
| [ColorArea、ColorField、ColorPicker、ColorSlider、ColorSwatch、ColorSwatchPicker、ColorWheel](./spec/color.md) | 標準 | `<input type="range">` |
| [Autocomplete](./spec/autocomplete.md) | WC | Combobox の一覧を、開いたままにする |
| [Wizard](./spec/wizard.md) | React | |
| [Virtualizer](./spec/virtualizer.md) | 標準 | `content-visibility` |
| [Reorder](./spec/reorder.md) | WC | 一覧と表の行を並べ替える。`useDragAndDrop` の `onReorder` にあたる |
| [ColumnHeader](./spec/table.md) | WC | 列の幅を変える。`ColumnResizer` にあたる |

## 作っていないもの

React Aria Components にはあるが、ここにはない。要る場面が出てから考える。

| もの | 今の代わり |
|---|---|
| 一覧から別の一覧へ動かす、項目の上に落とす(`useDragAndDrop` の `onMove`、`onInsert`、`onItemDrop`) | 行のメニューに、移す先を並べる。ファイルは `DropZone` |
| Tree の並べ替え | `Reorder` で包んだ `List` を入れ子にする |
| Table の行を選ぶ、セルを矢印キーで移る | 行を選ぶなら `GridList` |
| 吹き出しの先の三角(`OverlayArrow`) | なし |
| 選んだ印が隣へ滑る動き(`SelectionIndicator`、`SharedElementTransition`) | なし。動きは、目的を言えるときだけ付ける |
