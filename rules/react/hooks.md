---
description: React Hooks 编码规范（内置 Hook、自定义 Hook、Effect、Context、性能 Hook，以及与 lint/review 的最小衔接）
globs: /**/*.{js,jsx,ts,tsx}
alwaysApply: false
---

# React Hooks 规范

> 本文件中的 `hooks` 专指 React 代码中的 Hooks（如 `useState`、`useEffect`、自定义 `useXxx`）。工具/流程层 hooks、自动化、IDE/CLI 集成约定归 [../common/hooks.md](../common/hooks.md) 管理；本文件仅补充 React 技术栈下与编码、lint、review 直接相关的差异点。

**适用**：本规则适用于 React 17+ / 18+ 的函数组件项目，覆盖 **JavaScript/JSX** 与 **TypeScript/TSX**。若项目同时使用 TypeScript，请配合 **`rules/typescript/`**；组件组织与目录层级见同目录 **`coding-style.md`**、**`patterns.md`**。

**推荐**：新项目优先使用 React 18+ 与 TypeScript；已有项目按仓库现状落地，不为对齐规范强行升级框架、路由或数据层。

## 本文件覆盖

- 内置 Hook：`useState`、`useReducer`、`useEffect`、`useLayoutEffect`、`useRef`、`useContext`
- 自定义 Hook 的命名、职责拆分、参数设计与返回值设计
- 请求 Hook、订阅 Hook、定时器 Hook、DOM 监听 Hook
- Hook 相关的 lint / review 关注点
- Hook 改动时的最小测试要求

## 本文件不覆盖

- Git hooks、CLI hooks、IDE hooks、工作流 hooks
- 与工具权限、自动格式化、会话停止钩子相关的约定
- 非 React 技术栈中的 hook 概念

## 推荐能力基线（示例）

| 能力 | 首选 Hook / 方案 | 典型用途 |
|------|------------------|----------|
| 简单局部态 | `useState` | 开关、输入值、局部选中态、轻量筛选条件 |
| 复杂状态流 | `useReducer` | 多字段联动、动作语义明确、状态迁移复杂 |
| 稳定引用 / DOM | `useRef` | DOM 引用、实例缓存、非渲染驱动的可变值 |
| 外部系统同步 | `useEffect` | 请求、副作用、订阅、定时器、事件监听 |
| 布局测量 | `useLayoutEffect` | 读写布局、避免闪烁、同步测量 DOM |
| 跨层共享 | `useContext` / 外部 store | 主题、权限、用户信息、全局 UI 状态 |
| 性能优化 | `useMemo` / `useCallback` | 昂贵计算、稳定回调、受益明确的渲染边界 |
| 并发交互 | `useTransition` / `useDeferredValue` | 非紧急更新、输入流畅性优化（React 18+） |
| 服务端状态 | Query Hook | 查询、缓存、失效、重试、请求状态聚合 |

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 调用位置 | **禁止**在条件、循环、嵌套函数中调用 Hook；Hook 调用顺序必须稳定。 |
| 选型 | 简单局部状态优先 `useState`；存在清晰动作语义或多字段联动时再用 `useReducer`。 |
| Effect | `useEffect` 只用于与外部系统同步；**禁止**把可在 render 中推导的数据做成 “state + effect 二次同步”。 |
| Context | Context 只承载跨层级共享能力；**禁止**把页面私有临时态默认升级到 Context 或全局 store。 |
| Ref | `useRef` 用于稳定引用、DOM 与逃逸值；**禁止**把本该触发渲染的状态塞进 `ref` 偷偷维护。 |
| 性能 | `useMemo` / `useCallback` 只在收益明确时使用；**禁止**把它们当默认模板满铺。 |
| 自定义 Hook | 自定义 Hook **必须**以 `use` 开头，聚焦单一能力，暴露稳定且语义清晰的 API。 |
| 测试 | 公共 Hook 或高风险 Hook 改动后，**至少**补最小行为测试；不要只改实现不验证公共契约。 |

---

## 1. Hook 选型原则

| 场景 | 首选 | 不建议 |
|------|------|--------|
| 一个或少量局部值 | `useState` | 一上来用 `useReducer` / 全局 store |
| 多字段联动且动作语义明确 | `useReducer` | 多个 `useState` 散落在大组件里彼此耦合 |
| DOM 实例、计时器 ID、可变缓存 | `useRef` | 用 state 保存非渲染驱动值 |
| 跨多层共享主题/权限/用户信息 | `useContext` / 外部 store | 层层 props drilling 或页面里写隐式单例 |
| 服务端查询、缓存、重试、失效 | Query Hook / 数据层 | 每个组件自己写请求状态机 |

- `useState` 适合轻量、局部、更新路径短的状态；不要把所有状态都“习惯性”收进对象里。
- `useReducer` 适合多字段联动、撤销/重置、状态切换较多的场景；命名应围绕动作，而不是围绕 UI 控件。
- `useRef` 适合保存稳定引用、第三方实例、前一个值、节流/防抖句柄等；若 UI 需要随着值变化而刷新，应回到 state。
- 服务端状态优先通过专用数据 Hook 沉淀；请求、缓存、重试与失效策略不应散落在多个页面组件中。

---

## 2. 调用顺序与依赖关系

- Hook 调用必须位于组件或自定义 Hook 的**顶层**，不要封装在普通工具函数中再条件调用。
- 若某段逻辑需要按条件执行，应把条件放在 Hook **内部**，而不是把 Hook 放进条件分支。
- 依赖数组必须与 Hook 内部实际读取的值一致；**不要**为了压制重复执行而故意漏依赖。
- 依赖过多时，优先回头检查职责是否混杂、逻辑是否该拆成更小的 Hook，而不是盲目“消依赖”。
- 事件回调与副作用回调的职责分开：用户动作驱动的同步逻辑先放事件处理器，真正的外部同步再用 effect。

---

## 3. Effect Hooks

### 3.1 `useEffect`

- `useEffect` 适用于：
    - 请求或请求触发逻辑
    - 订阅/退订
    - 定时器
    - 浏览器事件监听
    - 与第三方系统同步
- `useEffect` 不适用于：
    - 纯派生值计算
    - 同步输入格式化
    - 点击按钮后的同步业务逻辑
    - 仅为“让代码跑起来”而补的二次状态同步
- 涉及请求、订阅、定时器时必须提供清理逻辑；请求要考虑取消或忽略过期结果。
- 在 React 18 严格模式下，effect 可能经历开发态双调用；副作用必须幂等，不能假设“只执行一次”。

### 3.2 `useLayoutEffect`

- 仅在**布局测量、滚动位置修正、同步读写 DOM 导致闪烁**等场景使用。
- 默认优先 `useEffect`，不要把 `useLayoutEffect` 当“更强版本的 effect”。
- 涉及 SSR / 同构场景时，确认项目是否已有安全封装，避免在服务端环境误用。

---

## 4. 状态共享与 Context Hooks

- Context 只承载**跨层级共享且语义稳定**的数据与动作，例如主题、权限、认证态、全局 UI 壳能力。
- 一个 Provider 不要承载太多互不相关的状态；优先按领域拆分，必要时做读写分离。
- Provider 应尽量靠近真正的使用边界，避免全应用最外层挂载“巨型全局 Context”。
- Context value 若频繁变化导致大范围重渲染，应优先缩小 Provider 范围、拆分 Context，再考虑显式稳定引用。
- 自建外部 store 接入 React 时，优先沿用项目既有方案；确需订阅外部源时，可使用 `useSyncExternalStore` 或团队既有封装。

---

## 5. 性能与并发 Hooks

- `useMemo` 适用于昂贵计算、稳定衍生值、作为下游记忆化依赖的场景；纯轻量表达式不必包。
- `useCallback` 适用于：
    - 需要传给 `memo` 子组件的稳定回调
    - 作为其它 Hook 依赖且确有稳定性收益
    - 第三方库要求稳定函数引用
- `useTransition` 用于把非紧急更新标记为低优先级，例如大列表过滤、搜索结果刷新。
- `useDeferredValue` 用于把高频输入与昂贵渲染解耦，优先改善输入流畅度而不是“延迟所有状态”。
- `useId` 用于无障碍关联 ID；**不要**把它当列表 `key`。
- 性能优化优先级：**缩小状态作用域 > 减少无意义上提 > 分层清晰 > 局部记忆化**。

---

## 6. 自定义 Hook 设计

- 一个自定义 Hook 只解决**一个可复用能力**，例如列表筛选、请求状态、滚动监听、表单提交流程。
- Hook 命名使用 `useXxx`；文件命名与导出命名保持一致。
- 参数超过 3 个、存在多个可选项或未来扩展可能性较高时，优先使用对象参数。
- 返回值应稳定且语义清晰；简单场景可返回 tuple，复杂业务场景优先返回对象。
- 公共 Hook 不应偷偷依赖页面路由参数、页面级 store、页面私有 Context；泛用 Hook 保持低耦合。
- 涉及数据请求的 Hook，优先暴露 `data`、`isLoading`、`error`、`refetch` 或项目既有语义，而不是把底层请求库细节直接外泄。

推荐形态示例：

```tsx
type UseUserSearchOptions = {
    initialKeyword?: string
}

type UseUserSearchResult = {
    keyword: string
    setKeyword: (nextKeyword: string) => void
    users: UserSummary[]
    isLoading: boolean
    error: Error | null
    refetch: () => Promise<void>
}

export function useUserSearch(
    options: UseUserSearchOptions = {},
): UseUserSearchResult {
    const [keyword, setKeyword] = useState(options.initialKeyword ?? '')
    // 请求、状态聚合、副作用封装

    return {
        keyword,
        setKeyword,
        users,
        isLoading,
        error,
        refetch,
    }
}
```

---

## 7. 与 lint / review 的衔接

- 以下场景应优先加载本文件进行审查：
    - 改动包含 `useEffect`、`useLayoutEffect`、`useMemo`、`useCallback`
    - 新增或修改自定义 Hook（`useXxx`）
    - 改动涉及请求 Hook、订阅、定时器、事件监听、Context Provider
    - 改动涉及 `props -> state -> effect` 一类同步逻辑
- React 项目应启用或对齐项目既有的 Hook 相关 lint 能力，例如 `eslint-plugin-react-hooks`。
- lint 结果用于辅助发现问题，但 review 结论不应机械等同于 lint 结果；对于清理、竞态、过度抽象、公共 Hook 隐式耦合等问题，仍需人工判断。

## 8. 可直接产出 finding 的问题类型

- `useEffect` 缺少清理，导致事件监听、订阅、定时器泄漏
- 为压制重复执行故意漏写依赖
- 把可直接派生的数据做成 `state + effect` 二次同步
- 公共 Hook 隐式读取页面私有路由参数、Context 或全局 store
- 请求 Hook 未处理竞态、取消或过期响应覆盖
- 仅靠 `useRef` 维护本应驱动渲染的状态
- 将 `useMemo` / `useCallback` 作为默认模板滥用

## 9. Hook 与单测

- 自定义 Hook 测试优先使用 `renderHook` 或最小宿主组件，不为测试暴露额外生产接口。
- Hook 若涉及请求、订阅、轮询、定时器、取消逻辑，至少覆盖：
    - 初始状态
    - 成功路径
    - 失败路径
    - 卸载或依赖变化后的清理行为
- 通用 Hook、组件库级 Hook 或对外暴露的共享 Hook，测试围绕**公开契约**写，而不是内部状态细节。
- 若 Hook 包装第三方库，测试本项目暴露的语义接口，不把测试绑死在第三方 DOM 结构或内部实现上。

---

## 10. 遗留项目兼容说明

- 对 React 17、旧版路由、Umi、Ant Design 老项目，优先跟随仓库现有写法与基础设施。
- 业务域 Hook 可以在页面或模块边界内协调 `dispatch`、`model` 读取、路由参数等遗留能力，但要把这类耦合收敛在领域边界，不要向下扩散到通用 Hook。
- 对外复用的公共 Hook 不应隐式读取 Dva / Umi model、全局路由对象或页面私有上下文；这类依赖应通过参数、回调或上层组合显式注入。
- 不为对齐本规则强行把类库、路由或数据层整体迁移到新方案。
- 发现历史 Hook 写法存在泄漏、竞态、依赖不完整等问题时，优先修正行为风险，再考虑模式升级。
- 遗留项目若暂未完整启用 Hook 相关 lint，也不应成为继续保留高风险写法的理由；至少对新增与改动部分按本文件收敛，并对依赖完整性、清理逻辑和竞态处理做人工 review。
---
## 11. 禁止事项

- **禁止**在条件、循环、普通工具函数中调用 Hook。
- **禁止**把派生值存进 state，再用 `useEffect` 做二次同步。
- **禁止**写“上帝 Hook”，把页面请求、路由、权限、布局、副作用全塞进一个 Hook。
- **禁止**为了“性能优化”默认给所有值和回调都套 `useMemo` / `useCallback`。
- **禁止**在公共 Hook 中隐式读取页面私有路由参数、Context 或全局 store，制造看不见的耦合。
- **禁止**把本该驱动渲染的值塞进 `useRef`，靠手动同步规避 React 状态流。

---

## 参考

- [../common/hooks.md](../common/hooks.md)
- [../common/coding-style.md](../common/coding-style.md)
- [coding-style.md](./coding-style.md)
- [patterns.md](./patterns.md)
- [testing.md](./testing.md)

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/typescript/` 或业务方最新书面配置冲突，以**项目侧**为准。
