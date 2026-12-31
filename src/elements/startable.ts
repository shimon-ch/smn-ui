/** 属性を書き換える要素に共通の、始めと終わり */
export interface Startable extends HTMLElement {
  /** `defer` を付けた要素を動かす。何度呼んでもよい */
  start(): void;
  /** 登録した処理をすべて外す */
  stop(): void;
}

interface Base extends Startable {
  /** 動き始めるたびに呼ぶ。`signal` は、止まるか、切断されると中断される */
  setup(signal: AbortSignal): void;
}

/**
 * 接続と切断を繰り返しても、処理を1回だけ登録する要素の元になる。
 *
 * サーバーには `HTMLElement` がないので、定義するときに初めて作る。
 */
export function startable(): new () => Base {
  return class extends HTMLElement implements Base {
    #stop: AbortController | null = null;
    #started = false;

    connectedCallback(): void {
      if (!this.#started && this.hasAttribute("defer")) return;
      if (this.ownerDocument.readyState !== "loading") {
        this.start();
        return;
      }
      // 解析の途中でつながると、子がまだない。読み終わってから始める
      const wait = () => {
        if (this.isConnected) this.connectedCallback();
      };
      this.ownerDocument.addEventListener("DOMContentLoaded", wait, { once: true });
    }

    disconnectedCallback(): void {
      this.#stop?.abort();
      this.#stop = null;
    }

    start(): void {
      this.#started = true;
      if (this.#stop || !this.isConnected) return;
      this.#stop = new AbortController();
      this.setup(this.#stop.signal);
    }

    stop(): void {
      this.#started = false;
      this.disconnectedCallback();
    }

    setup(_signal: AbortSignal): void {}
  };
}
