/**
 * 人が打ったのと同じように値を変える。
 *
 * React は input ごとに value を上書きして前の値を覚える。そのまま代入すると、変わっていないと
 * みなされて onChange が呼ばれない。元の setter を使う。
 */
export function setInputValue(input: HTMLInputElement, value: string): void {
  const before = input.value;
  writeValue(input, value);
  // 欄が値を丸めることがあるので、書いた後の値で比べる
  if (input.value !== before) input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** イベントを出さずに値を変える。React は、次の `input` で変わったことに気づく */
export function writeValue(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
}
