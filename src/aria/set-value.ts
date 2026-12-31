/**
 * 人が打ったのと同じように値を変える。
 *
 * React は input ごとに value を上書きして前の値を覚える。そのまま代入すると、変わっていないと
 * みなされて onChange が呼ばれない。元の setter を使う。
 */
export function setInputValue(input: HTMLInputElement, value: string): void {
  if (input.value === value) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
