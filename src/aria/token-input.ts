import { setInputValue } from "./set-value.ts";

/** 言葉の区切り。日本語入力のままで打てるものを含める */
const SEPARATOR = /[、,，;；\n\t]/;

export const splitTokens = (text: string): string[] =>
  text
    .split(SEPARATOR)
    .map((part) => part.trim())
    .filter((part) => part !== "");

export interface TokenInputOptions {
  /** 決まった言葉を渡す */
  readonly onAdd: (tokens: string[]) => void;
  /** 空の欄で、さらに前を消そうとしたとき */
  readonly onBack: () => void;
}

/** 打った文字を、Enter か区切りの文字で、言葉として取り出す */
export function tokenInput(
  input: HTMLInputElement,
  { onAdd, onBack }: TokenInputOptions,
  signal: AbortSignal,
): void {
  const take = (): boolean => {
    const tokens = splitTokens(input.value);
    setInputValue(input, "");
    if (tokens.length === 0) return false;
    onAdd(tokens);
    return true;
  };

  input.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing) return;
      // Safari は、変換を決める Enter を、変換が終わった後の 229 として伝える
      // oxlint-disable-next-line typescript/no-deprecated -- ほかに見分ける標準の方法がない
      if (event.keyCode === 229) return;
      if (event.key === "Enter" && input.value.trim() !== "") {
        // 言葉を決める途中で、フォームを送らない
        event.preventDefault();
        take();
      } else if (event.key === "Backspace" && input.value === "" && !event.repeat) {
        event.preventDefault();
        onBack();
      }
    },
    { signal },
  );
  const onInput = (event: Event) => {
    if (event instanceof InputEvent && event.isComposing) return;
    if (SEPARATOR.test(input.value)) take();
  };
  input.addEventListener("input", onInput, { signal });
  input.addEventListener("compositionend", onInput, { signal });
  // 1行の欄に貼ると、改行が消えて言葉がつながる
  input.addEventListener(
    "paste",
    (event) => {
      const text = event.clipboardData?.getData("text") ?? "";
      if (!SEPARATOR.test(text)) return;
      event.preventDefault();
      onAdd(splitTokens(input.value + text));
      setInputValue(input, "");
    },
    { signal },
  );
  // 打っただけで次の欄へ移っても、なくさない
  input.addEventListener("blur", () => take(), { signal });
}
