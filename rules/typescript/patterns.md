# TypeScript 工程惯用模式

> 本文件继承 [../common/patterns.md](../common/patterns.md)，补充 **纯 TS / TSX 工程** 在模块组织、类型边界、运行时校验与 Monorepo 方面的惯用做法。目录级 **React 页面与组件树** 见 **`rules/react/patterns.md`**。

**适用**：以 TypeScript 为主源码的前端应用、Node 服务、全栈包与 **Monorepo** 中的 `packages/*`。

---

## 1. 分层与「类型边界」

### 1.1 典型边界

| 层 | 职责 | 类型要点 |
|----|------|----------|
| **IO 边界** | HTTP、gRPC、WebSocket、文件、CLI 参数 | 入参/出参视为 **`unknown`**，经 **schema（Zod 等）** 或 **契约生成类型** 再进入域 |
| **域 / 用例** | 业务不变量、用例编排 | **领域类型** 不依赖框架；错误用 **`Result` 风格** 或 **`throw` 明确错误类型** |
| **UI / 适配** | React/Vue/CLI 表现层 | Props/命令与域类型映射；**禁止** UI 直接改写字段宽松的 DTO |

### 1.2 DTO 与领域模型

- **API DTO**：与 JSON 形状一致，可用 **`z.infer<typeof Schema>`** 作为唯一真相来源。
- **领域实体**：字段更窄（ branded id、非空字符串等）；在 **mapper** 中 `DTO → Domain`，**不在** 全仓共用同一松散 `interface` 混用。

### 1.3 错误类型

- 可恢复错误：返回 **`{ ok: false, error: E }`** 或 **`Result<T, E>`**。
- 编程错误： **`throw`** + 自定义 **`AppError`** 子类（若用类）；在边界记录日志并映射 HTTP 状态。

---

## 2. 模块与路径

- **路径别名**（如 `@/`、`@acme/core`）：在 `tsconfig` 与打包工具中 **同步配置**；避免深层 `../../../`。
- **包入口**：`package.json` **`exports`** 与 **`types`** / **`typesVersions`** 与 TS **`moduleResolution`** 一致（Node16+ 尤须注意）。
- **条件导出**：`import` 与 `require` 分支类型一致，避免 **双实现漂移**。

---

## 3. Barrel 文件（`index.ts`）

**谨慎使用**：

- **库**：barrel 易导致 **副作用导入** 与 **tree-shaking** 变差；优先 **显式子路径导出**（`package.json exports`）。
- **应用内**：可按功能域 `index.ts` 聚合，但 **禁止** 循环：`A/index` → `B/index` → `A`。

---

## 4. 常量与配置

- **环境变量**：集中 **`env.ts`**，用 schema 校验 **`process.env`**（Node）或 **`import.meta.env`**（Vite），导出 **窄类型** 对象。
- **功能开关**：`as const` 对象 + `satisfies` 校验键集合。

---

## 5. 可辩识联合与状态机

- 异步视图状态：**`idle | loading | success | error`**，各分支携带所需字段（如 `error` 仅在 `error`）。
- **禁止** 用 **多个独立 `boolean`** 表达互斥阶段（易出现非法组合）。

---

## 6. Branded types（可选进阶）

对 **UserId、OrderId** 等易混字符串，可使用 **名义 typing** 减少串用：

```ts
declare const __brand: unique symbol;
type UserId = string & { readonly [__brand]: "UserId" };
function createUserId(id: string): UserId {
    if (!/^[a-z0-9]{8}$/.test(id)) throw new TypeError("invalid user id");
    return id as UserId;
}
```

团队未统一工具函数前，**不要** 大面积引入以免噪音。

---

## 7. Monorepo（pnpm / npm workspaces）

- **每个包** 独立 `tsconfig.json`，`references` 做 **项目引用**（`composite`）以加速增量编译。
- **类型根**：共享类型放 **`packages/types`** 或 **`@acme/contracts`**，避免应用包互相引用源码路径。
- **工具版本**：**根** 锁 **`typescript` / `eslint` / `prettier`** 版本，子包不各自漂移。

---

## 8. 声明文件与 ambient

- **`.d.ts`**：全局声明、第三方模块补缺；**业务逻辑不放 `.d.ts`**。
- **`declare global`**：尽量少用；必须用则 **单文件集中** 并文档化。
- **避免** `namespace` 组织运行时代码。

---

## 9. 与测试目录的边界

- **`*.test.ts` / `*.spec.ts`**：与被测模块 **同目录或 `__tests__`** 以项目为准；**测试工厂** 不导出到生产 `exports`。
- **Mock 类型**：使用 **`vi.mocked` / `jest.MockedFunction`** 等，避免 `(fn as any)`。

---

## 10. 性能与编译体验

- **`skipLibCheck: true`**：常见于大型项目以换编译速度；**不能**替代对 **本仓库类型错误** 的修复。
- **大型生成代码**：独立目录并在 `tsconfig` 中 **exclude** 或单独 project，避免拖垮主编辑体验。

---

## 11. 文档与契约

- **OpenAPI / GraphQL Codegen** 生成类型：**提交生成物或 CI 生成** 二选一以团队为准；**禁止** 手写与服务器漂移的 DTO。
- 与 **`rules/common/api.md`** 对齐：单一事实来源。

---

## 12. AI 生成代码时的模式偏好

1. **先** 在 IO 边界定义 **schema + 推断类型**，再写内部逻辑。
2. **联合 + `switch`** 优于长链 **`optional chaining` + 默认值** 表达业务分支。
3. **复用** 已有 **`Result`/错误类型/mapper`**，不新造一套平行模型。
