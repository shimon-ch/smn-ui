import { renderToString } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Button, IconButton, Tooltip, TooltipTrigger } from "../src/index.ts";

test("DOM のないサーバーで描画でき、最初の属性がそろっている", () => {
  const html = renderToString(
    <>
      <TooltipTrigger>
        <Button>登録する</Button>
        <Tooltip>連絡は届きません</Tooltip>
      </TooltipTrigger>
      <IconButton label="閉じる">
        <svg aria-hidden="true" />
      </IconButton>
    </>,
  );
  expect(html).toMatch(/<button type="button" interestfor="([^"]+)" aria-describedby="\1"/);
  expect(html).toMatch(
    /<smn-tooltip class="smn-tooltip" id="[^"]+" popover="hint" role="tooltip">/,
  );
  expect(html).toContain('aria-label="閉じる"');
});
