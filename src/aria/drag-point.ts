import { setInputValue, writeValue } from "./set-value.ts";

/** 左上が 0、右下が 1 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

const clamp = (value: number): number => Math.min(Math.max(value, 0), 1);

/**
 * 押した場所と、押したまま動かした場所を渡す。外へ出ても、指を離すまで追う。
 * `begin` は押したときに1度だけ呼び、`false` を返すと始めない。
 */
export function dragPoint(
  area: HTMLElement,
  onPoint: (point: Point) => void,
  signal: AbortSignal,
  begin: (point: Point) => boolean = () => true,
): void {
  let pointer: number | null = null;
  const read = ({ clientX, clientY }: PointerEvent): Point => {
    const box = area.getBoundingClientRect();
    return {
      x: clamp((clientX - box.left) / box.width),
      y: clamp((clientY - box.top) / box.height),
    };
  };

  area.addEventListener(
    "pointerdown",
    (event) => {
      // 2本目の指で、つまみが飛ばないようにする
      if (event.button !== 0 || pointer !== null) return;
      const point = read(event);
      if (!begin(point)) return;
      pointer = event.pointerId;
      area.setPointerCapture(pointer);
      onPoint(point);
    },
    { signal },
  );
  area.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId === pointer) onPoint(read(event));
    },
    { signal },
  );
  area.addEventListener("lostpointercapture", () => (pointer = null), { signal });
}

const ranges = (area: HTMLElement): HTMLInputElement[] => [
  ...area.querySelectorAll<HTMLInputElement>("input[type=range]"),
];

const limits = (input: HTMLInputElement): [min: number, max: number] => [
  Number(input.min || 0),
  Number(input.max || 100),
];

/** `step` に合わせて丸めるのは、欄がする */
function setRatio(input: HTMLInputElement, ratio: number): void {
  const [min, max] = limits(input);
  setInputValue(input, String(min + (max - min) * ratio));
}

function ratioOf(input: HTMLInputElement): number {
  const [min, max] = limits(input);
  return max > min ? (input.valueAsNumber - min) / (max - min) : 0;
}

/**
 * 横と縦の値を、面の上の1点で動かす。中に `input[type=range]` を2つ、横、縦の順に置く。
 * 左右の矢印は横、上下の矢印は縦を動かし、動かした方へフォーカスも移す。
 */
export function rangePlane(area: HTMLElement, signal: AbortSignal): void {
  dragPoint(
    area,
    ({ x, y }) => {
      const [across, down] = ranges(area);
      if (!across || !down || across.disabled) return;
      if (!area.contains(document.activeElement)) across.focus();
      setRatio(across, x);
      setRatio(down, 1 - y);
    },
    signal,
  );
  // 押すと、フォーカスが外へ移る
  area.addEventListener("mousedown", (event) => event.preventDefault(), { signal });
  area.addEventListener(
    "keydown",
    (event) => {
      const [across, down] = ranges(area);
      const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
      if (!vertical && event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const input = vertical ? down : across;
      if (!input || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      input.focus();
      const step = Number(input.step || 1) * (event.shiftKey ? 10 : 1);
      const forward = event.key === "ArrowUp" || event.key === "ArrowRight";
      const next = input.valueAsNumber + (forward ? step : -step);
      // 端を越えた分は、欄が端に収める
      setInputValue(input, String(next));
    },
    { signal },
  );
}

/** 輪の上の角度で値を動かす。上が最小で、時計回りに増える。中に `input[type=range]` を1つ置く */
export function rangeWheel(wheel: HTMLElement, signal: AbortSignal): void {
  /** 輪の内側の端。半径に対する割合 */
  const hole = 0.7;
  const distance = ({ x, y }: Point) => Math.hypot(x - 0.5, y - 0.5) * 2;
  dragPoint(
    wheel,
    ({ x, y }) => {
      const [input] = ranges(wheel);
      if (!input || input.disabled) return;
      input.focus();
      const turn = Math.atan2(x - 0.5, 0.5 - y) / (2 * Math.PI);
      setRatio(input, (turn + 1) % 1);
    },
    signal,
    (point) => distance(point) <= 1 && distance(point) >= hole,
  );
  wheel.addEventListener("mousedown", (event) => event.preventDefault(), { signal });
}

/** つまみの半径(px)。この中を押したら、つまみをつかんだとみなして、押しただけでは動かさない */
const GRAB = 12;

/**
 * 範囲の始まりと終わりを、1本の線の上で動かす。中に `input[type=range]` を2つ、始まり、終わりの順に置く。
 * 線を押すと、近い方が動く。`area` の幅は、つまみの中心が動ける幅にする。
 */
export function rangePair(area: HTMLElement, signal: AbortSignal): void {
  let held: { input: HTMLInputElement; offset: number } | null = null;
  /** 2つが重なっているところを押した場所。動かした向きで、どちらかを決める */
  let undecided: number | null = null;

  const grab = (at: number, start: HTMLInputElement, end: HTMLInputElement) => {
    const [from, to] = [ratioOf(start), ratioOf(end)];
    const near = (ratio: number) => Math.abs(at - ratio) * area.clientWidth <= GRAB;
    if (from === to && near(from)) {
      if (undecided === null) {
        undecided = at;
        start.focus();
      }
      if (undecided === at) return;
      held = { input: at < undecided ? start : end, offset: undecided - from };
    } else {
      const input = Math.abs(at - from) <= Math.abs(at - to) && at < to ? start : end;
      const ratio = ratioOf(input);
      held = { input, offset: near(ratio) ? at - ratio : 0 };
    }
    held.input.focus();
  };

  dragPoint(
    area,
    ({ x }) => {
      const [start, end] = ranges(area);
      if (!start || !end || start.disabled) return;
      const at = getComputedStyle(area).direction === "rtl" ? 1 - x : x;
      if (!held) grab(at, start, end);
      if (held) setRatio(held.input, at - held.offset);
    },
    signal,
    () => {
      held = null;
      undecided = null;
      return true;
    },
  );
  area.addEventListener("mousedown", (event) => event.preventDefault(), { signal });

  // 始まりが終わりを追い越したら、並ぶところで止める。ほかの受け手より先に直す
  area.addEventListener(
    "input",
    ({ target }) => {
      const [start, end] = ranges(area);
      if (!start || !end || start.valueAsNumber <= end.valueAsNumber) return;
      if (target === start) writeValue(start, end.value);
      if (target === end) writeValue(end, start.value);
    },
    { signal, capture: true },
  );
}
