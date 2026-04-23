---
description: 适用于 .ts / .tsx 的 TypeScript 语言层编码规范；组件与 JSX 专项见 rules/react/；跨语言基线见 rules/common/coding-style.md。
---

# TypeScript 编码风格（语言层基线）

> 本文件在 [../common/coding-style.md](../common/coding-style.md) 的工程与命名哲学之上，约定 **TypeScript 语言与类型系统** 的默认行为。**React / JSX / 组件形态** 的专项规则见 **`rules/react/`**；Vue `<script lang="ts">` 中除本文件外的 SFC 约定见 **`rules/vue/coding-style.md`**。

**适用**：`**/*.ts`、`**/*.tsx`（含 `*.mts` / `*.cts` 若项目使用）。通过 globs 绑定到 TypeScript 源文件；与文件内或同目录既有风格冲突时，以**存量写法**为准，本文件用于新代码与审查基线。

**权威对齐**（概念层面，不要求逐字与某一文档一致）：[TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)、[typescript-eslint](https://typescript-eslint.io/rules/) 推荐集、社区广泛采用的 **Strict Mode** 与 **「显式边界、可推断实现」** 原则。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 逃逸类型 | **禁止** `any`；**禁止** `as any` 与等价双重断言「压错误」。未知结构用 **`unknown`**，在使用前用类型守卫、`Zod`/`Valibot` 等 **收窄**。 |
| 严格性 | 新文件、新模块须在 **`strict`**（或项目等价严格组合）下 **零新增** `// @ts-ignore` / `@ts-expect-error`；确需抑制须附 **Issue/理由**，并尽量缩窄范围。 |
| 断言 | **`as` 类型断言** 须有注释说明理由；优先 **类型守卫、泛型约束、`satisfies`** 替代「猜类型」。 |
| 空值 | 可空值显式标 **`T \| null \| undefined`** 或 **`T?`**；禁止依赖隐式 `undefined` 传播掩盖未初始化；使用 **`??`** 与 **`?.`** 表达合并与可选链意图。 |
| 错误捕获 | `catch (e)` 中 **`e` 视为 `unknown`**，在分支内收窄后再使用；**禁止**默认当 `Error` 或 `any` 用。 |
| 枚举 | 新代码**优先**字面量联合 + **`as const`** 对象；若使用 `enum`，须团队一致且知悉 **编译产物与 tree-shaking** 影响。 |
| 命名空间 | **避免**业务代码新增 `namespace`/`module` 旧式包裹；优先 **ES Module**。 |
| 模块边界 | **公共 API**（导出函数、类、类型）须有稳定签名；**实现细节**不导出或显式标 `@internal`（若工具链支持）。 |

---

## 1. 编译选项与工程基线

### 1.1 推荐 `compilerOptions`（新项目默认）

在团队未另有约定时，**至少**启用：

| 选项 | 说明 |
|------|------|
| `strict` | 含 `strictNullChecks`、`noImplicitAny` 等一组开关 |
| `noUnusedLocals` / `noUnusedParameters` | 减少死代码与误传参（可通过 `_` 前缀参数豁免时以项目 ESLint 为准） |
| `noImplicitReturns` | 分支返回值完整 |
| `noFallthroughCasesInSwitch` | `switch` 防贯穿 |
| `useUnknownInCatchVariables` | `catch` 变量为 `unknown`（TS 4.4+） |
| `verbatimModuleSyntax` | 区分 `import type` / `export type`，利于 emit 与工具链（TS 5.0+） |
| `noUncheckedIndexedAccess` | 索引访问结果为 `T \| undefined`（更贴近运行时，可选但推荐中大型库） |
| `exactOptionalPropertyTypes` | 区分「未写属性」与「显式 `undefined`」（可选，启用后需配套写法） |

**模块解析**：新工程优先 **`moduleResolution`: `bundler`**（配合 Vite/esbuild）或 **`node16`/`nodenext`**（Node ESM）；与 `package.json` `"type"` 一致。

### 1.2 `tsconfig` 分层

- **根 `tsconfig.json`**：引用路径、`paths`、严格基线。
- **`tsconfig.app.json` / `tsconfig.node.json`** 等：按运行时分离编译范围（常见 Vite 模板）。
- **测试 tsconfig**：继承主配置并打开 `vitest/globals` 等类型时，保持与生产 **同一严格度**，避免「测试里随便 `any`」。

---

## 2. 命名与文件

| 类别 | 约定 |
|------|------|
| 类型、接口、枚举名、React 组件 | **PascalCase** |
| 变量、函数、方法、属性、参数 | **camelCase** |
| 常量（配置键、魔法字符串集合） | **UPPER_SNAKE_CASE** 或 **`as const` 对象的小驼峰属性键**（二选一以项目为准，同一目录内一致） |
| 类型参数 | **`T`/`K`/`V`** 或 **有含义单词首字母大写**（`TId`、`TItem`），避免无意义单字母链 |
| 文件名 | **camelCase**（`userService.ts`）或与框架一致的 **PascalCase** 组件文件（`UserCard.tsx`）；**同一包内一种主风格** |
| 布尔 | **`is`/`has`/`should`/`can`** 前缀 |

**专用扩展名**：纯类型声明可用 **`.d.ts`**；实现与类型同文件优先，避免无必要的「仅类型文件」碎片化。

---

## 3. `type` 与 `interface`

| 场景 | 建议 |
|------|------|
| 对象形状、可声明合并（与第三方扩展） | **`interface`** |
| 联合、交叉、映射类型、`typeof` 推断、`keyof` 工具链 | **`type`** |
| React 组件 Props | 团队任选其一 **统一**；**不可**同一组件混用两种风格 |

**扩展**：`interface` 用 `extends`；`type` 用 `&`。避免 **「空接口」** 滥用；需要索引签名时明确文档含义。

---

## 4. 类型收窄与可辩识联合

- **自定义守卫**：`function isFoo(x: unknown): x is Foo { ... }`，返回值与实现一致。
- **可辩识联合（discriminated union）**：共享字段 **`kind` / `type` / `status`** 等字面量标签，在 `switch` 中收窄；**`default`** 分支 **`exhaustiveCheck`** 技巧或 **`assertNever(x)`** 保证穷尽。
- **`in` 操作符**：注意 **`"toString" in obj`** 等原型链行为；业务代码优先标签联合。

```ts
function assertNever(x: never): never {
    throw new Error(`Unexpected object: ${String(x)}`);
}
```

---

## 5. 泛型

- **约束**：`T extends U`，避免无约束泛型在函数体内随意索引。
- **默认类型参数**：仅在确有向后兼容需求时使用。
- **`const` 类型参数**（TS 5.0+）：字面量推断场景优先 `const T`。
- **避免** 过长嵌套泛型；复杂逻辑拆 **类型别名** 或 **辅助类型**。

---

## 6. `readonly`、不变性与 `satisfies`

- 对外暴露的纯数据结构、配置对象：字段尽量 **`readonly`**，与 [common 不可变原则](../common/coding-style.md) 一致。
- **`satisfies`**：在保持字面量窄类型同时检查「满足某宽类型」，优于宽注解 + `as const` 的某些组合误用。

```ts
const routes = {
    home: "/",
    user: "/user/:id",
} as const satisfies Record<string, `/${string}`>;
```

---

## 7. 导入与导出

- **类型专用导入导出**：启用 `verbatimModuleSyntax` 时 **`import type` / `export type`** 用于纯类型。
- **排序**：`import` 分组（builtin → external → internal → parent → sibling → index），组间空行；以 **ESLint `import-x`/`simple-import-sort`** 或 Prettier 插件落地。
- **Barrel（`index.ts`）**：库或大型包谨慎使用，避免 **循环依赖** 与 **tree-shaking** 退化；应用内按项目既有习惯。
- **默认导出**：应用代码可与框架一致（如 Next 页面）；**共享库内部** 倾向 **命名导出** 以利重构与跳转。

---

## 8. 异步与 Promise

- **`async` 函数** 返回类型显式 **`Promise<T>`** 或由实现推断；**禁止** 无处理的 **`Promise<void>`** 漂浮（须 `await` 或显式 `void` 与错误处理策略）。
- **`Promise.all`**：各任务错误策略一致；需「全 settled」用 **`Promise.allSettled`**。
- **取消**：与框架约定（`AbortSignal`）对齐，类型上传入 **`signal?: AbortSignal`**。

---

## 9. 类与 `this`（在 TS 中使用类时）

- **`public`/`private`/`protected`**：`private` 优先 **TS 原生 `#`** 若目标运行时支持且团队允许。
- **`override`**：开启 `noImplicitOverride` 时子类重写父方法须标注。
- **避免** 在业务服务类中混用 **`static` 可变状态**。

---

## 10. `.tsx` 与 JSX 的最小语言约定

> 组件设计、Hooks、性能、安全见 **`rules/react/`**。

- **组件返回值类型**：可由实现推断；导出库组件时显式 **`JSX.Element` / `React.ReactElement`** 或 **`ReactNode`** 按语义选择。
- **`children`**：显式 **`React.ReactNode`** 或更窄类型，避免隐式 `children`（视 React 版本与类型包版本）。
- **事件处理器**：使用 **React 类型包** 中的 **`FormEvent`/`ChangeEvent`** 等，避免手写 `(e: any)`。

---

## 11. 注释与 JSDoc

- **导出 API**：公共函数/复杂类型用 **JSDoc** 说明参数、返回值、不变量、**`@throws`**。
- **`@deprecated`**：迁移路径写清。
- **禁止** 用注释掩盖类型错误；应修正类型或收窄数据。

---

## 12. 与格式化工具的配合

- **Prettier** 负责换行与引号；**ESLint** 负责正确性与部分风格；**避免** 二者规则冲突（使用 `eslint-config-prettier`）。
- **typescript-eslint**：`recommended` / `recommended-type-checked`（须 `parserOptions.project`）二选一以 CI 成本为准。

---

## 13. 遗留与一般兼容

- **渐进严格**：存量文件不强制一次性 `strict` 扫全仓；**触碰到的文件** 在 PR 内 **不新增** `any` 与无理由断言，并优先局部收紧。
- **JavaScript 互操作**：`allowJs` 边界须有 **`JSDoc`** 或 **`.d.ts`** 过渡计划。
- **第三方库缺类型**：优先 **`@types/*`**；再无则 **最小 **`declare module`** 占位** 并集中管理，禁止散落 `any`。

---

## 14. 快速自检（语言层）

- [ ] 本文件变更在 IDE / CI 中 **`tsc` 无错误**
- [ ] 无新增 `any` / 无注释的 `@ts-expect-error`
- [ ] `catch` 与外部 JSON/API 数据已 **`unknown` + 收窄`**
- [ ] 导出 API 签名清晰，公共表面无泄露内部类型

更多流程见同目录 **`hooks.md`**。
