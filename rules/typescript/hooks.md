# TypeScript Hooks

> 本文件继承 [common/hooks.md](../common/hooks.md)，包含在编辑 **`.ts` / `.tsx`** 后推荐的自动化钩子与人工自检。

---

## PostToolUse Hooks（建议）

在 Cursor / Claude 等环境的 `settings` 中，对 TypeScript 源文件建议配置：

| 动作 | 说明 |
|------|------|
| **Prettier** | 保存或写入后格式化 `*.{ts,tsx,mts,cts}` |
| **ESLint** | `eslint --fix` 或项目等价脚本 |
| **`tsc --noEmit`** | 类型检查（可针对变更包：`pnpm exec tsc -b`） |

### 推荐的 Hook 配置（示例）

```json
{
  "postToolUse": [
    {
      "tool": "Write",
      "filePattern": "*.{ts,tsx}",
      "hook": "npx prettier --write"
    },
    {
      "tool": "Write",
      "filePattern": "*.{ts,tsx}",
      "hook": "npx eslint --max-warnings=0 --fix"
    }
  ]
}
```

路径与包管理器按项目替换（`pnpm exec` / `yarn` 等）。**大型 Monorepo** 可只对 **当前包** 跑 `tsc -p packages/foo/tsconfig.json --noEmit`，避免全量过慢。

---

## 警告（适合作为自定义 Hook 或审查提示）

- 警告 **`any`**、**`@ts-ignore`**、无说明的 **`@ts-expect-error`**
- 警告 **`JSON.parse` 结果直接断言为具体接口类型**
- 警告 **`eval` / `new Function`** 与 **模板字符串动态 `import()`**
- 警告 **硬编码密钥、令牌**（见 **`security.md`**）

---

## 编码完成后自检（`.ts` / `.tsx`）

对本次新增或改动的 TypeScript 文件：

1. 对照 **`coding-style.md`**、**`patterns.md`**（及项目 `AGENTS.md`）快速检查。
2. 执行项目脚本：**`typecheck`** + **`lint`**；有则再跑与改动相关的 **单元测试**。
3. 若触及 **IO 边界**，确认 **`unknown` + schema** 或等价校验已存在（见 **`security.md`**）。
