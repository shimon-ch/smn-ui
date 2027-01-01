/** 読み上げた後に残すと、画面を順に読む人が、同じ文に2回出会う */
const LIFETIME = 5000;

const timers = new WeakMap<Element, number>();
const said = new WeakMap<Element, string>();

/**
 * 先に置いた空の `role="status"` に、後から起きたことを書く。しばらくすると消す。
 * 間に次の文を書くと、前の文は読まれない。空の文を渡すと、読むのをやめて消す。
 * `lifetime` に `Infinity` を渡すと、次を書くまで残す。
 */
export function announce(
  status: Element,
  text: string,
  delay = 150,
  lifetime: number = LIFETIME,
): void {
  clearTimeout(timers.get(status));
  status.textContent = "";
  if (text === "") return;
  const write = () => {
    // VoiceOver は、間に空にしても、前と同じ文を読まない。読まれない空白を足して、違う文にする
    const next = text === said.get(status) ? `${text}\u00A0` : text;
    said.set(status, next);
    status.textContent = next;
    if (!Number.isFinite(lifetime)) return;
    timers.set(
      status,
      window.setTimeout(() => {
        status.textContent = "";
      }, lifetime),
    );
  };
  timers.set(status, window.setTimeout(write, delay));
}
