/** 全角と半角、大文字と小文字、カタカナとひらがな、空白の違いをなくす */
export const searchKey = (text: string): string =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));

/** ローマ字入力の途中は「たk」のように、かなになる前の字が残る。残りだけで探す */
export const withoutPendingRomaji = (text: string): string => text.replace(/[a-zａ-ｚ]+$/i, "");

/** 見出しか読みに、打った文字が含まれるか */
export function matchesSearch(query: string, ...texts: readonly string[]): boolean {
  const key = searchKey(query);
  return texts.some((text) => searchKey(text).includes(key));
}
