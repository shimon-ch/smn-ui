/** 列の幅を変える道具。幅は、見出しのセルの外側の大きさ(px) */
export interface ColumnSizer {
  /** 始めたときの、すべての列の幅 */
  readonly widths: readonly number[];
  readonly index: number;
  set(width: number): readonly number[];
  /** 始める前の見た目に戻す */
  restore(): void;
}

/**
 * 変えようとした列だけが動くように、ほかの列を今の幅で止める。表の幅は、列の合計になる。
 *
 * 幅は `<col>` に書く。なければ、見出しのセルに書く。見出しは1行で、`colspan` がないこと。
 */
export function columnSizer(header: HTMLTableCellElement): ColumnSizer | null {
  const table = header.closest("table");
  const row = header.parentElement;
  if (!table || !(row instanceof HTMLTableRowElement)) return null;
  const cells = [...row.cells];
  const widths = cells.map((cell) => cell.getBoundingClientRect().width);
  const index = cells.indexOf(header);
  const cols = [...table.querySelectorAll<HTMLTableColElement>(":scope > colgroup > col")];
  const targets = cols.length === cells.length ? cols : cells;
  const touched = [table, ...targets];
  const before = touched.map((element) => element.getAttribute("style"));
  const wasFixed = table.hasAttribute("data-fixed");

  return {
    widths,
    index,
    set(width) {
      const next = widths.with(index, width);
      for (const [at, target] of targets.entries()) {
        target.style.boxSizing = "border-box";
        target.style.width = `${next[at] ?? 0}px`;
      }
      table.style.tableLayout = "fixed";
      table.style.width = `${totalWidth(next)}px`;
      // 幅を決めた表では、長い語も折り返す。CSS がこの印を見る
      table.dataset["fixed"] = "";
      return next;
    },
    restore() {
      for (const [at, element] of touched.entries()) {
        const style = before[at];
        if (style) element.setAttribute("style", style);
        else element.removeAttribute("style");
      }
      table.toggleAttribute("data-fixed", wasFixed);
    },
  };
}

export const totalWidth = (widths: readonly number[]): number =>
  widths.reduce((sum, width) => sum + width, 0);
