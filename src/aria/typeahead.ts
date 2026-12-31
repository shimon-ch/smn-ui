const normalize = (text: string): string => text.normalize("NFKC").trim().toLowerCase();

/**
 * 打った文字で始まるものを、今の場所の次から探す。
 * 同じ文字を続けて打ったときは、その文字で始まるものを順に回る。
 */
export function findByPrefix(labels: readonly string[], typed: string, from: number): number {
  const query = normalize(typed);
  if (query === "") return -1;
  const repeated = query === query.charAt(0).repeat(query.length);
  const prefix = repeated ? query.slice(0, 1) : query;
  // 続きを打っている間は、今の場所も候補に残す
  const start = repeated ? from + 1 : Math.max(from, 0);
  for (let i = 0; i < labels.length; i++) {
    const index = (start + i) % labels.length;
    if (normalize(labels[index] ?? "").startsWith(prefix)) return index;
  }
  return -1;
}
