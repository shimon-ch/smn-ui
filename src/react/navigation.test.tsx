import { afterEach, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import {
  Breadcrumb,
  BreadcrumbItem,
  Carousel,
  CarouselSlide,
  NavigationBar,
  NavigationGroup,
  NavigationItem,
} from "../index.ts";
import { get, isOpen, mount, unmount, violations } from "./testing.tsx";

afterEach(unmount);

test("NavigationBar: Tab で順に移り、開いた一覧はリンクを押すと閉じる", async () => {
  const host = await mount(
    <NavigationBar aria-label="メイン">
      <NavigationItem>
        <a aria-current="page" href="#today">
          予約
        </a>
      </NavigationItem>
      <NavigationGroup label="設定">
        <NavigationItem>
          <a href="#staff">担当</a>
        </NavigationItem>
      </NavigationGroup>
    </NavigationBar>,
  );
  const list = get(HTMLElement, ".smn-navigation-list");
  await userEvent.click(page.getByRole("button", { name: "設定" }));
  expect(isOpen(list)).toBe(true);
  expect(await violations(host)).toEqual([]);
  await userEvent.click(page.getByRole("link", { name: "担当" }));
  expect(isOpen(list)).toBe(false);
  get(HTMLButtonElement, "nav button").focus();
  await userEvent.keyboard("{Enter}");
  expect(isOpen(list)).toBe(true);
  await userEvent.keyboard("{Escape}");
  expect(isOpen(list)).toBe(false);
  expect(document.activeElement?.textContent).toBe("設定");
});

test("Breadcrumb: 順番のある一覧で、今のページが分かる", async () => {
  const host = await mount(
    <Breadcrumb>
      <BreadcrumbItem>
        <a href="#top">ホーム</a>
      </BreadcrumbItem>
      <BreadcrumbItem current>予約</BreadcrumbItem>
    </Breadcrumb>,
  );
  await expect.element(page.getByRole("navigation", { name: "現在の場所" })).toBeVisible();
  expect(get(HTMLElement, "[aria-current=page]").textContent).toBe("予約");
  expect(await violations(host)).toEqual([]);
});

const slides = (
  <Carousel aria-label="作例">
    {["七五三", "成人式", "家族"].map((name) => (
      <CarouselSlide key={name} label={name}>
        <a href="#x">{name}を見る</a>
      </CarouselSlide>
    ))}
  </Carousel>
);
const position = () => get(HTMLElement, "[data-position]").textContent;
const button = (name: string) => page.getByRole("button", { name });
const visible = () => {
  const track = get(HTMLElement, "[data-track]").getBoundingClientRect();
  return [...document.querySelectorAll(".smn-carousel-slide")]
    .filter((slide) => Math.abs(slide.getBoundingClientRect().left - track.left) < 2)
    .map((slide) => slide.getAttribute("aria-label"))
    .join();
};

test("Carousel: ボタンで送れ、続けて押した分だけ進み、端でもフォーカスを失わない", async () => {
  const host = await mount(slides);
  expect(position()).toBe("3件中1件目");
  await expect.element(button("前へ")).toHaveAttribute("aria-disabled", "true");
  expect(await violations(host)).toEqual([]);
  await userEvent.dblClick(button("次へ"));
  await vi.waitFor(() => expect(visible()).toBe("家族"));
  expect(position()).toBe("3件中3件目");
  await expect.element(button("次へ")).toHaveAttribute("aria-disabled", "true");
  get(HTMLElement, "[data-go='-1']").focus();
  await userEvent.keyboard("{Enter}");
  expect(visible()).toBe("成人式");
  await userEvent.keyboard("{Enter}{Enter}");
  expect(visible()).toBe("七五三");
  expect(document.activeElement).toBe(get(HTMLElement, "[data-go='-1']"));
});

test("Carousel: ほかの方法で送っても、今の位置がそろう", async () => {
  await mount(slides);
  await vi.waitFor(() => expect(get(HTMLElement, "[role=status]").dataset["position"]).toBe(""));
  get(HTMLElement, ".smn-carousel-slide:last-child a").focus();
  await vi.waitFor(() => expect(position()).toBe("3件中3件目"));
});

test("Carousel: 部品の種類として読む名前も替えられる", async () => {
  await mount(
    <Carousel aria-label="Works" aria-roledescription="carousel">
      <CarouselSlide aria-roledescription="slide" label="One">
        1
      </CarouselSlide>
    </Carousel>,
  );
  const names = [...document.querySelectorAll("[aria-roledescription]")];
  expect(names.map((part) => part.getAttribute("aria-roledescription"))).toEqual([
    "carousel",
    "slide",
  ]);
});
