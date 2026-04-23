# TypeScript 测试约定

> 本文件继承 [../common/testing.md](../common/testing.md)，补充 **TypeScript 项目** 中单测、类型感知 Lint 与 Mock 的约定。**React 组件、RTL、Hook** 的交互测试见 **`rules/react/testing.md`**。

**推荐工具（示例）**：**Vitest** 或 **Jest** + **typescript-eslint**（type-checked 规则按需）+ **@types/node**。以项目 `package.json` 为准。

---

## 1. 测试文件的 TypeScript 设置

- **包含类型根**：测试文件须在 **`tsconfig`** 或 **`vitest`/`jest` 专用配置** 的 `include` 内，避免「测试里无类型」。
- **与生产同严格度**：**禁止** 测试专用 `tsconfig` 关闭 `strict` 以图省事；可对 **测试工具文件** 单独放宽个别规则（须团队明确）。
- **全局**：使用 `@testing-library/jest-dom` 等全局匹配器时，在 **`setupTests.ts`** 侧 **`import "@testing-library/jest-dom"`** 并配置 **类型引用**（`tsconfig` `types` 或三斜线指令），避免 **`any`** 化 expect。

---

## 2. 对 `unknown` 与 Mock 的类型纪律

- **被测模块若接收 `unknown`**：用 **合法/非法** 两套 fixture，断言 **narrow 后** 行为，而非 `as any` 塞数据。
- **Vitest**：`vi.mocked(fn)` 获取 mock 类型；**Jest**：`jest.mocked(fn)`（Jest 27+）。
- **部分 Mock**：`jest.spyOn(obj, "method")` 保留类型时，使用 **`MockInstance`** 泛型或 **`mockImplementation`** 的回调参数类型与真实签名一致。

```ts
import { vi, type MockedFunction } from "vitest";

declare function fetchUser(id: string): Promise<{ name: string }>;

const fetchUserMock = fetchUser as MockedFunction<typeof fetchUser>;
fetchUserMock.mockResolvedValue({ name: "Ada" });
```

---

## 3. 工厂函数与 `Partial`

- **测试工厂**：`function makeUser(over: Partial<User> = {}): User`，合并默认值，返回 **完整 `User`**，避免处处 **`as User`**。
- **`satisfies`**：大字面量 fixture 用 **`satisfies User`** 校验形状又不加宽类型。

---

## 4. 异步与计时器

- **`fakeTimers`**：恢复与 **Vitest/Jest** 文档一致；`async` 测试 **`await`/`expect`** 与 **flush** 顺序明确。
- **拒绝浮动 Promise**：测试内 **`void somePromise()`** 须显式 **`await`** 或 **`void` + eslint 豁免注释** 说明 fire-and-forget 意图。

---

## 5. 网络层

- **MSW / nock**：响应体类型与 **生产 DTO 类型** 一致；变更契约时 **同时** 更新 handler 与类型（或从 schema 生成）。

---

## 6. 覆盖率与边界

- **关键纯函数**：分支覆盖；**IO 边界** 以 **契约测试** 为主，不盲目追求行覆盖率数字。

---

## 7. React / TSX 交叉引用

- 组件测试优先 **@testing-library/react** 与 **`user-event`**；Props 使用 **`render(<X ... />)`** 的 **类型检查** 作为编译期契约。
- 详见 **`rules/react/testing.md`**。

---

## 8. AI 编写测试时的偏好

1. **先** 写 **类型正确的 fixture**，再写断言。
2. **禁止** 用 **`as any`** 消除 RTL `query*` 结果；使用 **`expect` 收窄** 或 **`if (!el) throw`** + 类型收窄。
3. **共享 setup** 抽到 **`setupTests.ts`** 或 **`test-utils.tsx`**，避免每个文件复制 **`vi.mock`** 样板导致类型不一致。
