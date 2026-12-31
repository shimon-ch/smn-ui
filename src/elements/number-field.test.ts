import { afterEach, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import "./number-field.ts";

afterEach(() => document.body.replaceChildren());

test("React なしで使える。付け直しても、1回押して1だけ進む", async () => {
  document.body.innerHTML = `<smn-number-field min="0"><input aria-label="人数" value="1"><button data-step="1">増やす</button></smn-number-field>`;
  const field = document.querySelector("smn-number-field");
  await userEvent.click(page.getByRole("button"));
  field?.remove();
  if (field) document.body.append(field);
  await userEvent.click(page.getByRole("button"));
  expect(document.querySelector("input")?.value).toBe("3");
});
