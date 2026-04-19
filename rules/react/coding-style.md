---
description: React JSX/TSX 与组件编码风格（Props、状态、Effect、事件、样式）；目录与模块边界见同目录 patterns.md
globs: /**/*.{js,jsx,ts,tsx}
alwaysApply: false
---

# React 编码风格（团队基线）

> 本文件继承 [../common/coding-style.md](../common/coding-style.md)，仅补充 React / JSX / TSX 特定内容。

**适用**：本规则通过 **globs** 绑定到 **`.js` / `.jsx` / `.ts` / `.tsx`** 等前端源码。复制到其它项目时，请修改 **`globs`** 以匹配实际路径。

**栈（示例）**：React 17+ / 18+ 函数组件项目，适用于 **JavaScript/JSX** 与 **TypeScript/TSX**。新项目优先 React 18+ + TypeScript；已有项目沿用仓库现状，不为对齐规范强行升级框架、语言或数据层。

**与项目层级规范的关系**：组件放在哪一目录、`pages`/`components`/`hooks`/`services` 如何划分，见同目录 **`patterns.md`**；Hooks 深度选型、自定义 Hook 设计与 Context 边界见 **`hooks.md`**。若项目同时使用 TypeScript，请配合 **`rules/typescript/`**。

## 技术栈基线（示例）

| 组件 | 约束 | 说明 |
|------|------|------|
| React | 17+ / 18+ | 新项目优先 React 18+；遗留项目按现有版本与能力落地 |
| TypeScript | 项目启用时必须配合；JS 项目不强行迁移 | 类型细节以 `rules/typescript/` 为准 |
| 工程框架 | Vite / Next.js / Remix / Umi | 默认沿用项目既有框架；新建纯 SPA 项目优先 Vite |
| 路由 | React Router / 框架路由 | 路由职责与页面边界以项目结构为准 |
| 状态 | Context / Zustand / Redux / Query 类库 | 优先沿用项目既有方案，不混搭造新层 |
| 数据获取 | TanStack Query / SWR / 项目既有请求层 / 框架既有数据层 | 服务端状态优先走专用数据层，不手搓散落缓存 |
| 单测 | Vite 项目优先 Vitest；遗留项目可 Jest / `umi test` | 详细约定见同目录 `testing.md` |
| 组件库 | 只选 1 套主组件库 + 内部通用组件层 | 选型与封装边界见同目录 `patterns.md` |

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 组件 | 新代码**默认**使用**函数组件 + Hooks**；除非项目已有明确历史包袱，**避免**新增 class component。 |
| Props | **禁止**在组件内改写 `props`；派生值用局部变量或 `useMemo`，回传父级通过回调 props。 |
| Hook 调用 | **禁止**在条件、循环、嵌套函数中调用 Hook；自定义 Hook 命名**必须**以 `use` 开头。 |
| Effect | `useEffect` 只用于**与外部系统同步**（请求、订阅、定时器、DOM 副作用）；**禁止**用它做可直接在 render 中推导的状态同步。 |
| 异步 | 新逻辑**优先** `async/await`；在 `useEffect` 中异步时，使用内部 async 函数 + 清理逻辑，**不要**把 effect 本身声明为 `async`。 |
| TypeScript | 使用 TS 时 **禁止** `any`；未知值用 `unknown`、泛型或与接口契约类型对齐，并在使用前收窄。 |
| JSX | 布局与交互优先语义化标签与可访问属性；**避免**用无意义 `div` 包裹一切。 |
| 样式 | **优先**项目既有样式方案（工具类、CSS Modules、styled-components 等）；**避免**无必要的内联 `style`。 |
| 文档 | 改动前端源码后，重大影响按 **`ai-develop`** 维护相关目录 `ai.dev.md`。 |

---

## 1. 组件与文件组织

- 组件文件过长或职责混杂时：**必须**拆为子组件、Hook 或纯工具函数，而不是继续堆在同一文件。
- **可复用**组件放在团队约定的共享目录（见 **`patterns.md`**）；**仅某功能使用**的放在该功能目录下。
- 单文件组件默认导出**单一主组件**；若只为一个组件单独建文件，**不要**额外创建空壳 barrel。
- 缩进、引号、分号、尾逗号、导入排序等格式细节，优先跟随仓库既有 **ESLint / Prettier / EditorConfig / 现有代码风格**；不要在局部文件自创格式。
- React 组件、Context、Provider 文件使用 **PascalCase**；自定义 Hook 文件使用 **camelCase** 并以 `use` 开头，例如 `useUserFilter.ts`。
- 第三方组件库的项目级封装优先沉淀到通用组件层；页面内不要四处直接暴露第三方组件库的底层 API。
- 同一文件内**推荐顺序**：
    1. `import`
    2. 常量 / 类型定义
    3. 组件 / Hook 主体
    4. 辅助函数（若仅本文件使用）
    5. `export default`（若项目使用默认导出）
- 同一段逻辑放在一起；**复杂分支、业务含义**写**简短**注释，避免废话注释与大段注释墙。

---

## 2. Props、受控组件与状态

- Props 视为**只读输入**；组件内部需要可编辑值时，使用局部 state 或受控模式，而不是直接改写 props。
- 表单、弹窗开关、分页、筛选等可被父级控制的值，优先采用**受控组件**模式，保持**单一事实来源**。
- 能由 `props`、路由参数、查询结果**直接推导**的数据，不要再存一份 state。
- 多个字段一起变化且存在清晰动作语义时，优先 `useReducer`；简单局部值用 `useState`。
- 当下一状态依赖上一状态时，**必须**使用函数式 `setState`（如 `setCount((prev) => prev + 1)`），避免闭包旧值导致竞态或批量更新错误。
- 状态命名体现语义，例如 `isOpen`、`selectedIds`、`draftTitle`，避免 `data1`、`temp` 这类无含义命名。

受控组件固定模式：

```tsx
type SearchInputProps = {
    value: string
    onChange: (nextValue: string) => void
}

export function SearchInput({ value, onChange }: SearchInputProps) {
    return (
        <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
        />
    )
}
```

---

## 3. Hooks 与副作用

- Hooks 的完整选型、自定义 Hook 设计、Context 边界与并发 Hook 使用原则，见同目录 **`hooks.md`**；本节只保留组件内最常见约束。
- Hook 调用顺序必须稳定；不要在 `if`、`for`、`switch`、事件回调内部声明 Hook。
- 自定义 Hook 聚焦**一个可复用能力**，例如请求状态、滚动监听、分页逻辑；不要把整页业务塞进单个 Hook。
- `useEffect` 先判断自己是不是**真的需要副作用**：
    - 若只是从 `props` 计算 `derivedValue`，直接在 render 中算。
    - 若只是处理点击后的同步逻辑，放进事件处理函数。
    - 若要订阅、请求、操作 DOM、注册定时器，再使用 effect。
- Effect 依赖数组必须与实际读取的值一致；**不要**为了“只执行一次”而故意漏依赖。
- 仅在确有**引用稳定性**或**昂贵计算**收益时使用 `useMemo` / `useCallback`；**不要**把它们当默认写法。
- 需要读取最新值但又不想让 effect 因函数身份变化反复触发时，优先采用项目允许的稳定回调方案；若仓库已启用 `useEffectEvent`，优先与现有用法保持一致。

异步 effect 固定模式：

```tsx
useEffect(() => {
    const controller = new AbortController()

    async function loadUsers() {
        try {
            const users = await fetchUsers({ signal: controller.signal })
            setUsers(users)
        } catch (error) {
            if (!controller.signal.aborted) {
                setError(error)
            }
        }
    }

    void loadUsers()

    return () => controller.abort()
}, [fetchUsers])
```

---

## 4. 事件、异步与数据请求

- 事件处理函数命名使用 `handleXxx`；传给子组件的回调 props 使用 `onXxx`。
- 请求层、缓存层、契约类型放在统一请求封装目录；组件内**不要**直接拼 URL 或散落处理鉴权头。
- 新逻辑统一用 `async/await`；回调式 API 先包成 Promise 再 `await`。
- 与用户动作直接相关、可能引发 loading / error / retry 的逻辑，优先放在明确的 action 函数中，不要散落在多个 effect 里。
- 涉及并发交互时，明确取消、去重、最后一次生效等策略，避免旧请求覆盖新状态。

---

## 5. JSX、语义化与可访问性

- 布局与结构优先使用语义化标签：`header`、`main`、`nav`、`section`、`article`、`footer`、`button`、`label` 等。
- 可点击元素优先使用原生 `button` / `a`；**不要**用 `div` + `onClick` 模拟按钮而缺少键盘可访问性。
- 列表渲染必须提供**稳定 key**；**禁止**在可重排列表中直接用数组索引做 key。
- 条件渲染要保证空态、错误态、加载态语义清晰；不要只返回一堆匿名 `<div>`。
- 用户可见文案、标题层级、表单标签和错误提示应可被屏幕阅读器理解；若用图标按钮，提供 `aria-label` 或可读文本。

---

## 6. 样式

- 布局与间距优先使用项目既有方案；工具类项目优先工具类，CSS Modules 项目优先模块化样式，避免风格混杂。
- 组件局部样式优先局部作用域方案，避免无节制污染全局选择器。
- 主题变量、颜色、间距与断点遵循项目设计令牌；**不要**在组件里反复硬编码样式常量。
- 需要根据状态切换样式时，优先通过 class 组合表达，而不是堆大量条件内联样式。
- **视觉与交互气质**：以**本产品**设计规范为准；本文件不重复产品色板与动效表。

---

## 7. 禁止事项

- **禁止**把业务派生值先塞进 `useState`，再用 `useEffect` 二次同步。
- **禁止**在组件 render 里直接发请求、直接操作 DOM 或写入全局可变对象。
- **禁止**在共享组件中偷偷依赖页面级 Context、路由参数或全局 store，造成隐式耦合。
- **禁止**为“性能优化”默认铺满 `useMemo` / `useCallback`，结果降低可读性。
- **禁止**为了通过类型检查把大量值直接断言成 `any` / `as unknown as Xxx`。

---

## 8. 遗留项目兼容说明

- 对 React 17、Umi、Ant Design 旧项目或 JavaScript 项目，优先沿用仓库既有组件写法、文件命名、状态管理与请求层组织。
- 不为对齐本规则强行把 JS 项目迁到 TS、把 Jest 迁到 Vitest、把类库或路由整体迁到新方案。
- review 时优先关注 **Props / 状态 / Effect / 请求 / 可访问性** 是否正确，而不是把历史项目与现代模板逐项逐字比对。

---

## 参考

- [../common/coding-style.md](../common/coding-style.md)
- [patterns.md](./patterns.md)
- [testing.md](./testing.md)
- [../common/ai-develop.md](../common/ai-develop.md)

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/typescript/` 或业务方最新书面配置冲突，以**项目侧**为准。
