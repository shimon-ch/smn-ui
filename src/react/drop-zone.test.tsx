import { afterEach, expect, test, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { DropZone } from "../index.ts";
import { get, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

const zone = () => get(HTMLElement, ".smn-drop-zone");
const names = () =>
  new FormData(get(HTMLFormElement, "form"))
    .getAll("photo")
    .map((file) => (file instanceof File ? file.name : ""));

function fire(type: string, ...files: readonly (readonly [string, string])[]): DragEvent {
  const dataTransfer = new DataTransfer();
  for (const [name, kind] of files) dataTransfer.items.add(new File(["a"], name, { type: kind }));
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
  zone().dispatchEvent(event);
  return event;
}

const JPG = ["家族.jpg", "image/jpeg"] as const;
const PNG = ["庭.png", "image/png"] as const;
const PDF = ["見積.pdf", "application/pdf"] as const;

test("DropZone: 落としたファイルを欄に入れ、種類の合わないものは断る", async () => {
  const [changed, rejected] = [vi.fn(), vi.fn()].map((mock) => mock);
  const host = await mount(
    <form>
      <DropZone
        accept="image/*"
        label="写真"
        multiple
        name="photo"
        onFilesChange={(files) => changed?.(files.map((file) => file.name))}
        onReject={(files) => rejected?.(files.map((file) => file.name))}
      />
    </form>,
  );
  expect(await violations(host)).toEqual([]);
  expect(fire("dragover", JPG).defaultPrevented).toBe(true);
  expect(zone().dataset["dropping"]).toBe("");
  fire("drop", JPG, PDF, PNG);
  expect(zone().dataset["dropping"]).toBeUndefined();
  await expect.element(page.getByText("家族.jpg", { exact: false })).toBeVisible();
  expect(names()).toEqual(["家族.jpg", "庭.png"]);
  expect(changed).toHaveBeenCalledExactlyOnceWith(["家族.jpg", "庭.png"]);
  expect(rejected).toHaveBeenCalledExactlyOnceWith(["見積.pdf"]);
});

test("DropZone: 1つだけの欄では、最初の1つを受け取る", async () => {
  const rejected = vi.fn<(files: readonly File[]) => void>();
  await mount(
    <form>
      <DropZone label="写真" name="photo" onReject={rejected} />
    </form>,
  );
  fire("drop", JPG, PNG);
  expect(names()).toEqual(["家族.jpg"]);
  expect(rejected.mock.calls[0]?.[0].map((file) => file.name)).toEqual(["庭.png"]);
});

test("DropZone: 使えない間は受け取らず、ページも移らない。文字を運ぶだけなら何もしない", async () => {
  const changed = vi.fn<() => void>();
  await mount(
    <form>
      <DropZone disabled label="写真" name="photo" onFilesChange={changed} />
    </form>,
  );
  expect(fire("dragover", JPG).defaultPrevented).toBe(true);
  expect(zone().dataset["dropping"]).toBeUndefined();
  expect(fire("drop", JPG).defaultPrevented).toBe(true);
  expect(changed).not.toHaveBeenCalled();
  expect(fire("dragover").defaultPrevented).toBe(false);
});
