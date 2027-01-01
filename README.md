# smn-ui

Web 標準の上に作った、アクセシブルな UI ライブラリ。React 19 から使う。Web Component と関数も、単独で使える。

まだ npm に公開していない。使うときは、GitHub のコミットを指して入れる。TypeScript のまま届くので、Vite のように TypeScript を変換する道具が要る。

```sh
pnpm add "github:shimon-ch/smn-ui#<コミットの ID>"
```

```tsx
import { Button, Tooltip, TooltipTrigger } from "@shimon-ch/smn-ui";
import "@shimon-ch/smn-ui/styles.css";
```

| 知りたいこと | 場所 |
|---|---|
| ある部品と、これから作る部品 | [docs/components.md](./docs/components.md) |
| 見た目の変え方 | [docs/tokens.md](./docs/tokens.md) |
| 部品ごとの仕様と制約 | [docs/spec/](./docs/spec/) |
| 作るときの約束 | [AGENTS.md](./AGENTS.md) |
| 標準のデザイン | [design/](./design/) |

スクリーンリーダーと実機では、まだ確かめていない。
