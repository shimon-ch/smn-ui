import { dragHandle, type HandleDrag } from "./drag-handle.ts";

/** `from` 番目を `to` 番目へ動かした写しを返す。番号は 0 から */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, to), ...items.slice(from, from + 1), ...rest.slice(to)];
}

interface Span {
  readonly top: number;
  readonly bottom: number;
}

/**
 * `from` 番目を `offset` だけ動かして放したときの、行き先の番号。進む側の端が、隣の中心を越えたら入れ替わる。
 * 項目のどこをつかんでも、上と下へ同じ長さで入れ替わる
 */
export function dropIndex(spans: readonly Span[], from: number, offset: number): number {
  const own = spans[from];
  if (!own) return from;
  const middle = ({ top, bottom }: Span) => (top + bottom) / 2;
  return offset > 0
    ? from + spans.slice(from + 1).filter((span) => middle(span) < own.bottom + offset).length
    : from - spans.slice(0, from).filter((span) => middle(span) > own.top + offset).length;
}

/** 端からこの近さ(px)まで引くと、送り始める */
const EDGE = 48;
/** 端まで引いたときに、1秒で送る長さ(px) */
const SPEED = 900;

/** 端の近くにいるときに、1秒で送る長さ。上へ送るときは負になる */
export function edgeSpeed(y: number, { top, bottom }: Span): number {
  // 低い一覧で、上と下の端が重ならないようにする
  const edge = Math.min(EDGE, (bottom - top) / 4);
  if (edge <= 0) return 0;
  const into = y < top + edge ? y - (top + edge) : y > bottom - edge ? y - (bottom - edge) : 0;
  return Math.max(-1, Math.min(1, into / edge)) * SPEED;
}

/** 縦に送れる祖先を、内側から並べる。最後はページ */
function scrollers(element: Element): Element[] {
  const found: Element[] = [];
  const page = element.ownerDocument.scrollingElement;
  for (let at = element.parentElement; at; at = at.parentElement) {
    if (at === page || at === element.ownerDocument.body) continue;
    if (/auto|scroll/.test(getComputedStyle(at).overflowY)) found.push(at);
  }
  return page ? [...found, page] : found;
}

function visible(scroller: Element): Span {
  const { clientHeight } = scroller.ownerDocument.documentElement;
  if (scroller === scroller.ownerDocument.scrollingElement) return { top: 0, bottom: clientHeight };
  const { top, bottom } = scroller.getBoundingClientRect();
  return { top: Math.max(top, 0), bottom: Math.min(bottom, clientHeight) };
}

export interface ReorderDragOptions {
  /** 押したものから、つまみを探す */
  readonly find: (target: Element) => HTMLElement | null;
  /** つまみを持つ項目。縦に並んでいること */
  readonly itemOf: (handle: HTMLElement) => HTMLElement | null;
  /** 項目と同じ一覧にある項目すべて。自分も含む */
  readonly itemsOf: (item: HTMLElement) => readonly HTMLElement[];
  /** 放したときに入る隙間。今の場所と同じか、放した後は `null` */
  readonly onTarget: (gap: { item: HTMLElement; y: number } | null) => void;
  /** 放した。この中で並べ替えると、動きが付く */
  readonly onDrop: (item: HTMLElement, to: number) => void;
}

/** 放した後に落ち着くまで(ms)と、その動き方。CSS の --_ease と同じ */
const SETTLE = { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };

/**
 * つまみを引いて、縦に並んだ項目の場所を選ぶ。引いている項目は指に付いて動き、ほかの項目は放すまで
 * 動かない。端まで引くと、一覧とページを送る。
 *
 * 引いている項目に `data-dragging`、放してから落ち着くまで `data-settling` を付ける。
 */
export function reorderDrag(
  root: HTMLElement,
  { find, itemOf, itemsOf, onTarget, onDrop }: ReorderDragOptions,
  signal: AbortSignal,
): void {
  /** 落ち着く途中の項目 */
  const settling = new Map<HTMLElement, Animation>();
  const tops = (items: readonly HTMLElement[]) =>
    new Map(items.map((item) => [item, item.getBoundingClientRect().top]));

  /** 今見えている場所から、並べ替えた後の場所へ滑らせる */
  const settle = (before: ReadonlyMap<HTMLElement, number>, moved: HTMLElement) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [item, top] of before) {
      const distance = top - item.getBoundingClientRect().top;
      if (Math.abs(distance) < 1) continue;
      const motion = item.animate({ translate: [`0 ${distance}px`, "0 0"] }, SETTLE);
      settling.set(item, motion);
      if (item === moved) item.dataset["settling"] = "";
      motion.addEventListener("finish", () => {
        if (settling.get(item) !== motion) return;
        settling.delete(item);
        delete item.dataset["settling"];
      });
    }
  };

  const begin = (handle: HTMLElement): HandleDrag | null => {
    const item = itemOf(handle);
    if (!item) return null;
    // 落ち着く途中でつかんだら、見えている場所から続ける
    const seen = item.getBoundingClientRect().top;
    for (const [each, motion] of settling) {
      motion.cancel();
      delete each.dataset["settling"];
    }
    settling.clear();
    const grabbed = seen - item.getBoundingClientRect().top;
    const list = item.parentElement ?? root;
    /** 一覧を送っても、項目と一緒に動く高さ */
    const origin = () => list.getBoundingClientRect().top - list.scrollTop;
    const start = origin();
    const areas = scrollers(item);

    let offset = 0;
    let to = itemsOf(item).indexOf(item);
    let pointer: { dy: number; y: number } | null = null;
    let frame = 0;
    let last = performance.now();

    const spansOf = (items: readonly HTMLElement[]): Span[] =>
      items.map((each) => {
        const { top, bottom } = each.getBoundingClientRect();
        return each === item ? { top: top - offset, bottom: bottom - offset } : { top, bottom };
      });

    const scroll = (y: number, seconds: number) => {
      const spans = spansOf(itemsOf(item));
      const [first, final] = [spans[0], spans.at(-1)];
      if (!first || !final) return;
      for (const area of areas) {
        const view = visible(area);
        const speed = edgeSpeed(y, view);
        // 一覧の端がもう見えているなら、その先へは送らない
        if (speed === 0 || (speed > 0 ? final.bottom <= view.bottom : first.top >= view.top)) {
          continue;
        }
        const before = area.scrollTop;
        // 1px に満たない量は捨てられるので、切り上げる
        const top = Math.sign(speed) * Math.ceil(Math.abs(speed) * seconds);
        area.scrollBy({ top, behavior: "instant" });
        if (area.scrollTop !== before) return;
      }
    };

    const place = ({ dy }: { dy: number }) => {
      const items = itemsOf(item);
      const from = items.indexOf(item);
      const spans = spansOf(items);
      const [own, first, final] = [spans[from], spans[0], spans.at(-1)];
      if (!own || !first || !final) return;
      // 一覧の外へは出さない。出すと送れる長さが伸び、終わりなく送られる
      const free = grabbed + dy - (origin() - start);
      offset = Math.max(first.top - own.top, Math.min(final.bottom - own.bottom, free));
      item.style.translate = `0 ${offset}px`;

      to = dropIndex(spans, from, offset);
      const others = spans.filter((_, index) => index !== from);
      const [above, below] = [others[to - 1], others[to]];
      const gap =
        above && below ? (above.bottom + below.top) / 2 : (above?.bottom ?? below?.top ?? own.top);
      onTarget(to === from ? null : { item, y: gap });
    };

    const tick = (now: number) => {
      // 別の画面へ行って戻ったときに、一度に送らない
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pointer) {
        scroll(pointer.y, seconds);
        place(pointer);
      }
      frame = requestAnimationFrame(tick);
    };

    const finish = (drop: boolean) => {
      cancelAnimationFrame(frame);
      if (drop && pointer) place(pointer);
      const before = tops(itemsOf(item));
      item.style.translate = "";
      delete item.dataset["dragging"];
      onTarget(null);
      if (drop && to !== itemsOf(item).indexOf(item)) onDrop(item, to);
      settle(before, item);
    };

    item.dataset["dragging"] = "";
    frame = requestAnimationFrame(tick);
    return {
      move: ({ y }, { clientY }) => (pointer = { dy: y, y: clientY }),
      drop: () => finish(true),
      cancel: () => finish(false),
    };
  };

  dragHandle(root, find, begin, signal);
}
