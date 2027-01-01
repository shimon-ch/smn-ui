"use client";
import {
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { describeDate, splitDate } from "../aria/date.ts";
import {
  DATE_FIELD_TAG,
  type DateChangeEvent,
  type DateFieldElement,
} from "../elements/date-field.ts";
import { IconButton } from "./button.tsx";
import { Calendar, type CalendarOptions, type DateRange, RangeCalendar } from "./calendar.tsx";
import { Description, FieldError, type FieldProps, RequiredMark, useField } from "./field.tsx";
import { classNames } from "./names.ts";
import { Popover, PopoverTrigger } from "./popover.tsx";
import { useRedraw } from "./use-redraw.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-date-field": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<DateFieldElement>,
        DateFieldElement
      > & {
        defer?: boolean;
        invalid?: boolean;
        min?: string | undefined;
        max?: string | undefined;
        "incomplete-text"?: string;
        "invalid-text"?: string;
        "range-text"?: string;
        locale?: string | undefined;
      };
    }
  }
}

interface DateTexts {
  yearText?: string | undefined;
  monthText?: string | undefined;
  dayText?: string | undefined;
  /** 年月日の一部だけが入っているとき */
  incompleteText?: string | undefined;
  /** 日付と読めないとき */
  invalidText?: string | undefined;
  /** `min` と `max` の外のとき */
  rangeText?: string | undefined;
}

interface DateInputOptions extends DateTexts {
  /** 「2027-01-05」の形 */
  min?: string | undefined;
  max?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  form?: string | undefined;
  /** 読めた日付と、カレンダーを書く言葉。`ja` で始まるときは和暦を添える */
  locale?: string | undefined;
}

type GroupProps = Omit<
  HTMLAttributes<HTMLFieldSetElement>,
  "defaultValue" | "onChange" | "role" | "children"
>;

/** 今の値を要素に合わせ、要素で変わった値を受け取る */
function useDateElement(
  ref: RefObject<DateFieldElement | null>,
  current: string,
  onChange: (value: string) => void,
) {
  const started = useRef(false);
  const redraw = useRedraw();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const listener = (event: DateChangeEvent) => {
      onChange(event.detail.value);
      redraw();
    };
    element.addEventListener("datechange", listener);
    // React が動き始める前に打った日付は、消さずに受け取る。その後は、React の値に合わせる
    if (!started.current) element.start();
    else if (element.value !== current) element.setValue(current);
    started.current = true;
    return () => element.removeEventListener("datechange", listener);
  });
}

function DateInputs({
  elementRef,
  initial,
  current,
  name,
  autoComplete,
  min,
  max,
  required,
  disabled,
  readOnly,
  form,
  locale,
  invalid,
  yearText = "年",
  monthText = "月",
  dayText = "日",
  incompleteText = "年、月、日をすべて入れてください",
  invalidText = "ある日付を入れてください。年は西暦4桁か、「令和9」のように書きます",
  rangeText = "選べる範囲の日付を入れてください",
  children,
}: DateInputOptions & {
  elementRef: RefObject<DateFieldElement | null>;
  initial: string;
  current: string;
  name: string | undefined;
  autoComplete?: "bday" | undefined;
  invalid: boolean;
  children?: ReactNode;
}) {
  const readingId = useId();
  const date = splitDate(initial);
  // 後は要素が書く。読めない日付が入っているときも、誤りとして伝えるため
  const [firstInvalid] = useState(invalid);
  const part = (key: "year" | "month" | "day", text: string) => (
    <label className="smn-date-part">
      <input
        aria-describedby={key === "year" ? readingId : undefined}
        aria-invalid={firstInvalid}
        autoComplete={autoComplete ? `${autoComplete}-${key}` : "off"}
        className="smn-input"
        data-part={key}
        defaultValue={date?.[key]}
        disabled={disabled}
        form={form}
        inputMode="numeric"
        readOnly={readOnly}
        required={required}
        type="text"
      />
      <span>{text}</span>
    </label>
  );
  return (
    <DATE_FIELD_TAG
      className="smn-date-field"
      defer
      incomplete-text={incompleteText}
      invalid={invalid}
      invalid-text={invalidText}
      locale={locale}
      max={max}
      min={min}
      range-text={rangeText}
      ref={elementRef}
    >
      <div className="smn-date-parts">
        {part("year", yearText)}
        {part("month", monthText)}
        {part("day", dayText)}
        {children}
      </div>
      <input disabled={disabled} form={form} name={name} type="hidden" value={current} />
      <div className="smn-date-reading" data-reading="" id={readingId} role="status">
        {date && describeDate(initial, locale)}
      </div>
    </DATE_FIELD_TAG>
  );
}

function Group({
  texts,
  required,
  className,
  children,
  ...props
}: GroupProps & {
  texts: FieldProps;
  required: boolean | undefined;
  children: (invalid: boolean) => ReactNode;
}) {
  const { control, ...field } = useField(props, texts);
  const { "aria-invalid": invalid, ...attributes } = control;
  return (
    <fieldset {...props} {...attributes} className={classNames("smn-field", className)}>
      <legend className="smn-label">
        <span id={field.labelId}>{texts.label}</span>
        {required && <RequiredMark text={texts.requiredText} />}
      </legend>
      <Description id={field.descriptionId}>{texts.description}</Description>
      {children(invalid)}
      <FieldError id={field.errorId} labelId={field.labelId}>
        {texts.error}
      </FieldError>
    </fieldset>
  );
}

export interface DateFieldProps extends GroupProps, FieldProps, DateInputOptions {
  /** 送る名前。値は「2027-01-05」の形になる */
  name?: string;
  value?: string;
  defaultValue?: string;
  /** 空か、日付と読めないときは `""` */
  onValueChange?: (value: string) => void;
  /** 生年月日の自動入力を使う */
  autoComplete?: "bday";
}

/** 決まっている日付を打つ。生年月日など */
export function DateField(props: DateFieldProps) {
  return <DateGroup {...props} />;
}

function DateGroup({
  label,
  description,
  error,
  requiredText,
  name,
  value,
  defaultValue = "",
  onValueChange,
  autoComplete,
  min,
  max,
  required,
  disabled,
  readOnly,
  form,
  locale,
  yearText,
  monthText,
  dayText,
  incompleteText,
  invalidText,
  rangeText,
  calendar,
  ...props
}: DateFieldProps & {
  calendar?: Pick<CalendarOptions, "isDateUnavailable" | "firstDay"> & { text: string };
}) {
  const ref = useRef<DateFieldElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  // 初めの値は変えない。変えると、フォームを戻したときの値も変わる
  const [initial] = useState(value ?? defaultValue);
  const [own, setOwn] = useState(initial);
  const current = value ?? own;
  const change = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };
  useDateElement(ref, current, change);
  return (
    <Group {...props} required={required} texts={{ label, description, error, requiredText }}>
      {(invalid) => (
        <DateInputs
          {...{
            autoComplete,
            current,
            disabled,
            form,
            initial,
            invalid,
            locale,
            max,
            min,
            name,
            readOnly,
            required,
          }}
          {...{ yearText, monthText, dayText, incompleteText, invalidText, rangeText }}
          elementRef={ref}
        >
          {calendar && (
            <CalendarPopover
              buttonText={calendar.text}
              disabled={disabled || readOnly}
              popoverRef={popover}
            >
              <Calendar
                aria-label={calendar.text}
                firstDay={calendar.firstDay}
                isDateUnavailable={calendar.isDateUnavailable}
                locale={locale}
                max={max}
                min={min}
                onValueChange={(date) => {
                  if (date !== current) change(date);
                  popover.current?.hidePopover();
                }}
                value={current}
              />
            </CalendarPopover>
          )}
        </DateInputs>
      )}
    </Group>
  );
}

const CalendarIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d="M5 5h14v15H5zM5 10h14M8 3v4M16 3v4" />
  </svg>
);

/** 開くと、選んでいる日か今日にフォーカスする。閉じると、開いたボタンへ戻る */
function CalendarPopover({
  buttonText,
  disabled,
  popoverRef,
  children,
}: {
  buttonText: string;
  disabled: boolean | undefined;
  popoverRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  // 前に開いたときに送った月を残さない
  const [opened, setOpened] = useState(0);
  return (
    <PopoverTrigger>
      <IconButton disabled={disabled} label={buttonText}>
        <CalendarIcon />
      </IconButton>
      <Popover
        aria-label={buttonText}
        className="smn-calendar-popover"
        onBeforeToggle={(event) => {
          if (event.newState === "open") setOpened((count) => count + 1);
        }}
        onToggle={(event) => {
          if (event.newState !== "open") return;
          event.currentTarget.querySelector<HTMLElement>("[data-date][tabindex='0']")?.focus();
        }}
        ref={popoverRef}
        role="dialog"
      >
        <div key={opened}>{children}</div>
      </Popover>
    </PopoverTrigger>
  );
}

export interface DatePickerProps extends DateFieldProps, CalendarOptions {
  /** カレンダーを開くボタンの名前 */
  calendarText?: string;
}

/** 日付を打つか、カレンダーから選ぶ。近い日を、曜日を見ながら選ぶときに使う */
export function DatePicker({
  calendarText = "カレンダーから選ぶ",
  isDateUnavailable,
  firstDay,
  ...props
}: DatePickerProps) {
  return <DateGroup {...props} calendar={{ text: calendarText, isDateUnavailable, firstDay }} />;
}

const NO_RANGE: DateRange = { start: "", end: "" };

export interface DateRangePickerProps
  extends GroupProps, FieldProps, DateInputOptions, CalendarOptions {
  startName?: string;
  endName?: string;
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  startText?: string;
  endText?: string;
  calendarText?: string;
  /** 終了日が開始日より前のとき */
  orderText?: string;
}

/** 始まりと終わりの日を選ぶ */
export function DateRangePicker({
  label,
  description,
  error,
  requiredText,
  startName,
  endName,
  value,
  defaultValue = NO_RANGE,
  onValueChange,
  startText = "開始日",
  endText = "終了日",
  calendarText = "カレンダーから選ぶ",
  orderText = "開始日と同じか、後の日付を入れてください",
  isDateUnavailable,
  firstDay,
  min,
  max,
  required,
  disabled,
  readOnly,
  form,
  locale,
  yearText,
  monthText,
  dayText,
  incompleteText,
  invalidText,
  rangeText,
  ...props
}: DateRangePickerProps) {
  const startRef = useRef<DateFieldElement>(null);
  const endRef = useRef<DateFieldElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const [initial] = useState(value ?? defaultValue);
  const [own, setOwn] = useState(initial);
  const current = value ?? own;
  const change = (next: DateRange) => {
    setOwn(next);
    onValueChange?.(next);
  };
  useDateElement(startRef, current.start, (start) => change({ ...current, start }));
  useDateElement(endRef, current.end, (end) => change({ ...current, end }));
  const shared = { disabled, form, locale, max, readOnly, required, yearText, monthText, dayText };
  const texts = { incompleteText, invalidText };
  return (
    <Group {...props} required={required} texts={{ label, description, error, requiredText }}>
      {(invalid) => (
        <div className="smn-date-range">
          <div aria-label={startText} role="group">
            <span aria-hidden="true" className="smn-date-range-label">
              {startText}
            </span>
            <DateInputs
              {...shared}
              {...texts}
              elementRef={startRef}
              initial={initial.start}
              current={current.start}
              invalid={invalid}
              min={min}
              name={startName}
              rangeText={rangeText}
            />
          </div>
          <div aria-label={endText} role="group">
            <span aria-hidden="true" className="smn-date-range-label">
              {endText}
            </span>
            <DateInputs
              {...shared}
              {...texts}
              elementRef={endRef}
              initial={initial.end}
              current={current.end}
              invalid={invalid}
              min={current.start || min}
              name={endName}
              rangeText={current.start ? orderText : rangeText}
            >
              <CalendarPopover
                buttonText={calendarText}
                disabled={disabled || readOnly}
                popoverRef={popover}
              >
                <RangeCalendar
                  aria-label={calendarText}
                  endText={endText}
                  firstDay={firstDay}
                  isDateUnavailable={isDateUnavailable}
                  locale={locale}
                  max={max}
                  min={min}
                  onValueChange={(range) => {
                    change(range);
                    popover.current?.hidePopover();
                  }}
                  startText={startText}
                  value={current}
                />
              </CalendarPopover>
            </DateInputs>
          </div>
        </div>
      )}
    </Group>
  );
}
