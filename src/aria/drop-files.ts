/** `accept` 属性と同じ読み方で、受け取れるファイルかを確かめる。落としたファイルは、ブラウザが確かめない */
export function acceptsFile(
  file: { readonly name: string; readonly type: string },
  accept: string,
): boolean {
  const kinds = accept
    .toLowerCase()
    .split(",")
    .map((kind) => kind.trim())
    .filter((kind) => kind !== "");
  if (kinds.length === 0) return true;
  const type = file.type.toLowerCase();
  return kinds.some((kind) =>
    kind.startsWith(".")
      ? file.name.toLowerCase().endsWith(kind)
      : kind.endsWith("/*")
        ? type.startsWith(kind.slice(0, -1))
        : type === kind,
  );
}

export interface DropFilesOptions {
  /** 入れる先の `input[type=file]`。`accept`、`multiple`、`disabled` に従う */
  readonly input: HTMLInputElement;
  /** 種類か数が合わず、受け取らなかったファイル */
  readonly onReject?: (files: File[]) => void;
}

const hasFiles = (data: DataTransfer | null): data is DataTransfer =>
  data?.types.includes("Files") ?? false;

/**
 * 欄のまわりのどこに落としても、欄に入れる。貼っても入れる。
 * 受け取れる間は `data-dropping` を付ける。
 */
export function dropFiles(
  zone: HTMLElement,
  { input, onReject }: DropFilesOptions,
  signal: AbortSignal,
): void {
  const take = (files: readonly File[]) => {
    if (files.length === 0) return;
    const box = new DataTransfer();
    const rejected: File[] = [];
    for (const file of files) {
      const full = !input.multiple && box.items.length > 0;
      if (full || !acceptsFile(file, input.accept)) rejected.push(file);
      else box.items.add(file);
    }
    if (box.items.length > 0) {
      input.files = box.files;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (rejected.length > 0) onReject?.(rejected);
  };

  // 何もしないと、落としたファイルにページが置き換わる。使えない欄でも防ぐ
  const over = (event: DragEvent) => {
    if (!hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = input.disabled ? "none" : "copy";
    if (!input.disabled) zone.dataset["dropping"] = "";
  };
  const leave = () => delete zone.dataset["dropping"];
  zone.addEventListener("dragenter", over, { signal });
  zone.addEventListener("dragover", over, { signal });
  zone.addEventListener(
    "dragleave",
    ({ relatedTarget }) => {
      if (!(relatedTarget instanceof Node && zone.contains(relatedTarget))) leave();
    },
    { signal },
  );
  zone.addEventListener(
    "drop",
    (event) => {
      leave();
      if (!hasFiles(event.dataTransfer)) return;
      event.preventDefault();
      if (!input.disabled) take([...event.dataTransfer.files]);
    },
    { signal },
  );
  zone.addEventListener(
    "paste",
    (event) => {
      if (!hasFiles(event.clipboardData) || input.disabled) return;
      event.preventDefault();
      take([...event.clipboardData.files]);
    },
    { signal },
  );
  signal.addEventListener("abort", leave, { once: true });
}
