import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
  run: {
    cache: true,
  },
  pack: {
    entry: [
      "src/index.ts",
      "src/aria/index.ts",
      "src/elements/*.ts",
      "!src/elements/{item-list,startable}.ts",
      "!src/**/*.test.ts",
    ],
    platform: "neutral",
    dts: true,
    // "use client" をファイルごとに残すため、1つにまとめない
    unbundle: true,
  },
  test: {
    projects: [
      {
        test: {
          name: "browser",
          expect: { poll: { timeout: 3000 } },
          include: ["src/**/*.test.{ts,tsx}"],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [{ browser: "chromium" }, { browser: "firefox" }, { browser: "webkit" }],
          },
        },
      },
      { test: { name: "node", include: ["tests/**/*.test.{ts,tsx}"] } },
    ],
  },
  lint: {
    ignorePatterns: [".claude/**", "dist/**", "example/dist/**"],
    options: {
      typeAware: true,
      typeCheck: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: "error",
    },
    categories: {
      correctness: "error",
      suspicious: "error",
    },
    plugins: ["import", "jsx-a11y", "oxc", "react", "typescript", "unicorn"],
    rules: {
      "import/no-cycle": "error",
      "react/react-in-jsx-scope": "off",
      // fieldset はフォームのまとまりとして読まれる。group に当たる要素がほかにない
      "jsx-a11y/prefer-tag-over-role": "off",
      "react/rules-of-hooks": "error",
      // CSS と Web Component の登録は、読み込むことそのものが目的になる
      "import/no-unassigned-import": [
        "error",
        {
          allow: [
            "**/*.css",
            "**/elements/*",
            "./tooltip.ts",
            "./number-field.ts",
            "./carousel.ts",
            "./column-resizer.ts",
            "./combobox.ts",
            "./toast-region.ts",
            "./date-field.ts",
            "./menu.ts",
            "./menubar.ts",
            "./reorder.ts",
            "./tabs.ts",
            "./toolbar.ts",
            "./grid-list.ts",
            "./listbox.ts",
            "./tag-group.ts",
            "./tree.ts",
          ],
        },
      ],
      "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "typescript/no-deprecated": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/no-unnecessary-condition": "error",
      // 取りうる値をすべて挙げるか、残りをまとめて扱うと `default` に書くかの、どちらかを求める
      "typescript/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
      // その場でだけ使う小さな関数は、使う場所のすぐ近くに置く
      "unicorn/consistent-function-scoping": "off",
      // 値を返さない経路は型検査が見つける。すべての場合を挙げた switch の後にも return を求めるので使わない
      "typescript/consistent-return": "off",
    },
  },
  fmt: {
    ignorePatterns: ["**/*.md", ".claude/**", "apm.lock.yaml", "design/**", "src/styles/**"],
  },
});
