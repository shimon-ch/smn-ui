"use client";
import {
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  addDays,
  addMonths,
  clampDate,
  describeYear,
  type FirstDay,
  formatDate,
  monthWeeks,
  nextDate,
  splitDate,
  today,
} from "../aria/date.ts";
import { classNames, type Named } from "./names.ts";

export interface CalendarOptions {
  /** 「2027-01-05」の形 */
  min?: string | undefined;
  max?: string | undefined;
  /** 選べない日。休みの日など */
  isDateUnavailable?: ((date: string) => boolean) | undefined;
  /** 週の始まり。0 は日曜日、1 は月曜日 */
  firstDay?: FirstDay | undefined;
  /** 日付と曜日を書く言葉。`ja` で始まるときは、年に和暦を添える */
  locale?: string | undefined;
}

interface CalendarTexts {
  previousText?: string;
  nextText?: string;
  yearText?: string;
  monthText?: string;
  todayText?: string;
  selectedText?: string;
}

type BaseProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "defaultValue" | "onSelect" | "aria-label" | "aria-labelledby" | "children"
> &
  Named &
  CalendarOptions &
  CalendarTexts;

interface GridProps {
  /** 選んでいる日。月を開くときの始まりにもなる */
  anchor: string;
  /** 2日以上を選べる */
  multiple?: boolean;
  /** その日の状態。`note` は日付に続けて読み上げる */
  stateOf: (date: string) => { selected: boolean; between?: boolean; note?: string | undefined };
  onPick: (date: string) => void;
  /** フォーカスか、乗せた日 */
  onPreview?: (date: string) => void;
  footer?: ReactNode;
}

const never = () => () => {};

/** サーバーとブラウザでは、時差で今日が違う。サーバーでは決めない */
const useToday = (): string | null => useSyncExternalStore(never, today, () => null);

const YEARS_AROUND = 10;

const Arrow = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d={d} />
  </svg>
);

function CalendarBase({
  min,
  max,
  isDateUnavailable,
  firstDay = 0,
  locale = "ja-JP",
  previousText = "前の月",
  nextText = "次の月",
  yearText = "年",
  monthText = "月",
  todayText = "今日",
  selectedText = "選択中",
  anchor,
  multiple,
  stateOf,
  onPick,
  onPreview,
  footer,
  className,
  ...props
}: BaseProps & GridProps) {
  const now = useToday();
  const [moved, setMoved] = useState<string | null>(null);
  const [turned, setTurned] = useState(false);
  const [lastAnchor, setLastAnchor] = useState(anchor);
  if (anchor !== lastAnchor) {
    setLastAnchor(anchor);
    // 自分で選んだときは、押した日に留まる。外から変わったときだけ、その月へ移る
    if (moved !== null && !stateOf(moved).selected) setMoved(null);
  }
  const box = useRef<HTMLDivElement>(null);
  const focusAfter = useRef(false);

  // 今日が分かるまで仮の月を置き、見えないようにする
  const start = splitDate(anchor) ? anchor : now;
  const cursor = moved ?? clampDate(start ?? "2000-01-01", min, max);
  const { year, month } = splitDate(cursor) ?? { year: 2000, month: 1 };

  useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    box.current?.querySelector<HTMLElement>(`[data-date="${cursor}"]`)?.focus();
  }, [cursor]);

  const outside = (date: string) => date !== clampDate(date, min, max);
  const move = (date: string) => {
    const to = clampDate(date, min, max);
    if (to.slice(0, 7) !== cursor.slice(0, 7)) setTurned(true);
    setMoved(to);
    return to;
  };
  /** その月に、選べる範囲の日が1日もない */
  const blocked = (months: number) => {
    const to = addMonths(`${cursor.slice(0, 8)}01`, months);
    return clampDate(to, min, max).slice(0, 7) !== to.slice(0, 7);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = event.currentTarget.matches(":dir(rtl)");
    const to = nextDate(event.key, cursor, { shift: event.shiftKey, rtl, firstDay });
    if (to === null) return;
    event.preventDefault();
    const next = move(to);
    focusAfter.current = next !== cursor;
    onPreview?.(next);
  };

  const step = (months: 1 | -1, text: string, d: string) => (
    <button
      aria-disabled={blocked(months)}
      aria-label={text}
      className="smn-icon-button"
      data-variant="quiet"
      onClick={() => {
        if (!blocked(months)) move(addMonths(cursor, months));
      }}
      type="button"
    >
      <Arrow d={d} />
    </button>
  );

  const first = Math.max(Number(min?.slice(0, 4) ?? 0), year - YEARS_AROUND);
  const last = Math.min(Number(max?.slice(0, 4) ?? 9999), year + YEARS_AROUND);
  const sunday = "2023-01-01";
  const title = formatDate(cursor, locale, { year: "numeric", month: "long" });
  const separator = locale.startsWith("ja") ? "、" : ", ";

  return (
    <div
      {...props}
      className={classNames("smn-calendar", className)}
      data-pending={start === null || undefined}
      ref={box}
      role="group"
    >
      <div className="smn-calendar-header">
        <div className="smn-select">
          <select
            aria-label={yearText}
            onChange={(event) => move(addMonths(cursor, (Number(event.target.value) - year) * 12))}
            value={year}
          >
            {Array.from({ length: Math.max(last - first + 1, 1) }, (_, i) => first + i).map((y) => (
              <option key={y} value={y}>
                {describeYear(`${y}${cursor.slice(4, 8)}01`, locale)}
              </option>
            ))}
          </select>
        </div>
        {step(-1, previousText, "M15 6l-6 6 6 6")}
        <div className="smn-select">
          <select
            aria-label={monthText}
            onChange={(event) => move(addMonths(cursor, Number(event.target.value) - month))}
            value={month}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option disabled={m !== month && blocked(m - month)} key={m} value={m}>
                {formatDate(`2000-${String(m).padStart(2, "0")}-01`, locale, { month: "long" })}
              </option>
            ))}
          </select>
        </div>
        {step(1, nextText, "M9 6l6 6-6 6")}
      </div>
      <span className="smn-visually-hidden" role="status">
        {/* 開いただけでは読まない。月を移したときだけ伝える */}
        {turned && title}
      </span>
      <table
        aria-label={title}
        aria-multiselectable={multiple}
        onKeyDown={onKeyDown}
        // 表の形のまま、矢印キーで移れることを伝える。APG の日付の例と同じ
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
        role="grid"
      >
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => addDays(sunday, i + firstDay)).map((day) => (
              <th abbr={formatDate(day, locale, { weekday: "long" })} key={day} scope="col">
                {formatDate(day, locale, { weekday: "short" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(cursor, firstDay).map((week, row) => (
            <tr key={week.find((date) => date !== null) ?? row}>
              {week.map((date, column) => {
                // 月の外の日は出さない。押せるように見え、同じ日が2か月に出る
                // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                if (date === null) return <td key={column} />;
                const { selected, between = false, note } = stateOf(date);
                const disabled = outside(date) || (isDateUnavailable?.(date) ?? false);
                const isToday = date === now;
                const name = [
                  isToday && todayText,
                  formatDate(date, locale, { month: "long", day: "numeric", weekday: "long" }),
                  selected && (note ?? selectedText),
                ];
                return (
                  <td
                    aria-selected={selected || between}
                    data-between={between || undefined}
                    key={column}
                  >
                    <button
                      aria-disabled={disabled || undefined}
                      aria-label={name.filter(Boolean).join(separator)}
                      className="smn-calendar-day"
                      data-date={date}
                      data-selected={selected || undefined}
                      data-today={isToday || undefined}
                      onClick={() => {
                        setMoved(date);
                        if (!disabled) onPick(date);
                      }}
                      onPointerEnter={() => onPreview?.(date)}
                      tabIndex={date === cursor ? 0 : -1}
                      type="button"
                    >
                      {Number(date.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {footer}
    </div>
  );
}

export type CalendarProps = BaseProps & {
  /** 「2027-01-05」の形。選んでいなければ `""` */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/** 1日を選ぶ月の表 */
export function Calendar({ value, defaultValue = "", onValueChange, ...props }: CalendarProps) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  return (
    <CalendarBase
      {...props}
      anchor={current}
      onPick={(date) => {
        setOwn(date);
        onValueChange?.(date);
      }}
      stateOf={(date) => ({ selected: date === current })}
    />
  );
}

export interface DateRange {
  /** 「2027-01-05」の形。選んでいなければ `""` */
  readonly start: string;
  readonly end: string;
}

const NO_RANGE: DateRange = { start: "", end: "" };

export type RangeCalendarProps = BaseProps & {
  value?: DateRange;
  defaultValue?: DateRange;
  /** 終わりの日まで選んだときに呼ぶ */
  onValueChange?: (value: DateRange) => void;
  startText?: string;
  endText?: string;
  /** 始まりの日を選んだ後に出す案内 */
  pickEndText?: string;
};

/** 始まりと終わりの日を、続けて選ぶ月の表 */
export function RangeCalendar({
  value,
  defaultValue = NO_RANGE,
  onValueChange,
  startText = "開始日",
  endText = "終了日",
  pickEndText = "終わりの日を選んでください",
  ...props
}: RangeCalendarProps) {
  const [own, setOwn] = useState(defaultValue);
  /** 先に選んだ日。終わりを選ぶまでの間だけある */
  const [picked, setPicked] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const current = value ?? own;
  const other = preview ?? picked;
  const shown =
    picked === null || other === null
      ? current
      : picked < other
        ? { start: picked, end: other }
        : { start: other, end: picked };

  const noteOf = (date: string) =>
    [date === shown.start && startText, date === shown.end && endText].filter(Boolean).join("、");

  return (
    <CalendarBase
      {...props}
      anchor={current.start}
      multiple
      footer={
        <div className="smn-calendar-footer" role="status">
          {picked && pickEndText}
        </div>
      }
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key !== "Escape" || picked === null) return;
        // 選びかけだけをやめる。開いている Popover は閉じない
        event.preventDefault();
        setPicked(null);
      }}
      onPick={(date) => {
        if (picked === null) {
          setPicked(date);
          setPreview(date);
          return;
        }
        const range = picked < date ? { start: picked, end: date } : { start: date, end: picked };
        setPicked(null);
        setOwn(range);
        onValueChange?.(range);
      }}
      onPreview={setPreview}
      stateOf={(date) => ({
        selected: date === shown.start || date === shown.end,
        between: shown.start < date && date < shown.end,
        note: noteOf(date),
      })}
    />
  );
}
