# React 工程组织与惯用模式

> 本文档由原 **`rules/react-gj/patterns.md`**（目录、命名、模块边界）与 **`rules/react-dx/patterns.md`**（组合、状态、数据获取、并发等设计模式）合并；两篇互补，检索时按需阅读。

---

## 第一篇：项目层级与模块边界

### React 技术栈项目层级规范

> 本文件继承 [../common/patterns.md](../common/patterns.md)，仅补充 React 前端在目录、分层与工程组织方面的特定模式。

**适用**：本规则约束 **前端工程目录、命名、模块边界与路径引用**，不规定组件文件内的具体写法。组件内 **Props、状态、Effect、事件与样式** 等，见同目录 **`coding-style.md`**。

**路径**：本规则以常见 **`src/` 源码树** 为示意。若前端根目录不叫 `src/`（如 `client/src/`、`apps/web/src/`），请结合项目实际路径理解并调整引用。

**栈（示例）**：React 17+ / 18+ 项目。新项目常见组合为 React 18 + Vite + React Router；若项目使用 Umi、Next.js、Remix 或其它框架，以框架目录为准，但**模块边界职责**仍应一致。

---

## 新项目技术栈与组件库选型建议（非 review 阻塞项）

> 本节用于新项目、架构升级或组件库选型时的建议，**不作为 code review finding 的直接依据**。既有项目优先沿用仓库现状与团队既有约定。

| 能力 | 推荐基线 | 说明 |
|------|----------|------|
| 应用框架 | Vite / Next.js / Remix / Umi | 新建纯 SPA 项目优先 Vite；已有框架项目沿用既有约定 |
| 路由 | React Router / 框架路由 | 路由层职责与页面边界保持一致 |
| 数据获取 | TanStack Query / SWR / 项目既有请求层 | 服务端状态优先走专用数据层 |
| 本地状态 | `useState` / `useReducer` / Context / 外部 store | 先局部、后共享、再全局 |
| 单测 | Vitest / Jest + RTL + user-event + MSW | 详见同目录 `testing.md` |
| E2E | Playwright / Cypress | 覆盖关键用户路径而不是替代全部测试 |
| 组件库策略 | 1 套主组件库 + 内部通用组件层 | 不默认混用多套重型组件库 |

---

## 1. 目录、命名与模块边界

### 1.1 核心原则

1. **单文件不建夹**：若目录内**仅一个**组件文件且无同目录子模块，应 **flatten** 到父级，避免 `Foo/Foo.tsx` 式独占空壳目录。
2. **组件大驼峰、文件夹小驼峰**：组件文件使用 **PascalCase**，文件夹使用 **camelCase**；自定义 Hook 文件名以 `use` 开头。
3. **pages 只放页面组件**：`src/pages`（或项目约定的 `views`）仅存放页面级组件。新建或重构结构时，若项目无既有命名约定，建议使用后缀 **`Page`**，例如 `HomePage.tsx`；若项目历史上使用 `View`、`index.js` 或框架约定式页面结构，沿用仓库现状，不强行改名。
4. **组件单一职责**：每个组件只负责一项功能；多职责时拆子组件、Hook 或纯工具模块。
5. **页面子组件归属**：某页面抽出的子组件放在 `components/` 下**对应该页面（或功能模块）**的小驼峰目录中，例如 `components/homePage/HomeHero.tsx`。
6. **团队级共享组件**：可跨项目/团队复用的基础组件 → `components/common/widgets`（或团队约定等价路径）。
7. **项目级共享组件**：跨页面、跨模块复用 → `components/common/`。
8. **页面/模块内共享**：同一功能模块内多处复用 → 该模块目录下的 `common/`，例如 `components/homePage/common/`。
9. **子组件再拆分**：子组件需继续拆分时，在其旁建**同名小驼峰文件夹**，例如 `components/homePage/homeHero/MetricCard.tsx`。
10. **辅助文件跟随主组件**：某 `.tsx` 的专属 Hook、类型、常量、测试数据等，放在同目录下与组件同名的小驼峰文件夹中，例如 `components/elements/ElementText.tsx` 与 `components/elements/elementText/measure.ts`。
11. **引用路径**：跨模块引用优先使用项目别名（如 `@/`），与同仓库既有习惯一致。

### 1.2 基础目录结构

以下为常见 **Vite + React** 前端根目录示意。项目若使用框架路由或 Monorepo，请将 `src/` 替换为实际前端根，但 **入口 / 路由 / 状态 / 请求 / 工具 / 页面 / 组件** 的职责边界应保持一致。

```text
src/
├── main.tsx                        # 应用入口：createRoot、全局样式、路由/Provider 挂载
├── App.tsx                         # 根组件：布局壳、路由出口、全局级 UI（宜保持精简）
├── routes/                         # 路由表、懒加载、导航守卫（或按框架约定放置）
│   └── index.tsx
├── pages/                          # 仅页面组件；新项目常见命名 *Page.tsx
│   ├── HomePage.tsx
│   └── SettingsPage.tsx
├── components/
│   ├── common/                     # 原则 7：跨页面、跨模块复用
│   │   ├── AppModal.tsx
│   │   ├── DataTable.tsx
│   │   └── widgets/                # 原则 6：跨团队/跨项目级基础组件
│   │       └── TSelect.tsx
│   ├── homePage/                   # 原则 5：小驼峰，对应某页/某功能模块
│   │   ├── HomeHero.tsx
│   │   ├── HomeHeader.tsx
│   │   ├── common/                 # 原则 8：仅本模块内多处复用
│   │   │   └── HomeChip.tsx
│   │   └── homeHero/               # 原则 9：子组件再拆分
│   │       └── MetricCard.tsx
│   └── elements/
│       ├── ElementText.tsx         # 原则 10：主组件与同目录并列
│       └── elementText/
│           ├── measure.ts
│           └── highlightRects.ts
├── hooks/                          # 可复用逻辑：滚动、请求状态、筛选、拖拽等
│   ├── common/
│   │   └── useScroll.ts
│   └── homePage/
│       └── useHomeScroll.ts
├── services/                       # 接口管理：HTTP 调用、API 封装、契约对齐
│   └── userService.ts
├── stores/                         # 全局/跨页面状态（Redux、Zustand、Context helpers 等）
│   └── userStore.ts
├── utils/                          # 纯函数、格式化、与 UI 弱耦合的 helpers
│   └── formatDate.ts
└── types/                          # 共享类型（按项目需要）
    └── user.ts
```

| 目录/文件 | 职责摘要 |
|-----------|----------|
| `main.tsx` | 创建应用实例、挂载路由与全局 Provider、引入全局样式。 |
| `App.tsx` | 根模板与顶层布局；复杂业务 UI 下沉到 `pages/` / `components/`。 |
| `routes/` | 路由定义与守卫；页面级代码分割路径与 `pages/` 命名对齐。 |
| `stores/` | 全局或跨页面状态；异步数据流经 `services/` 或统一封装后再写入 store。 |
| `services/` | 请求层：路径、方法、鉴权、类型定义；组件不直接拼 URL。 |
| `hooks/` | 可复用的 UI/状态逻辑；不要把整页结构和 DOM 布局塞进 Hook。 |
| `utils/` | 无 UI、可单测的通用工具；业务强相关逻辑优先放对应功能目录。 |

若团队已采用 `api/`、`repositories/`、`store/` 等历史目录名，与上表视为**等价职责**，以仓库既有结构为准，不必为对齐规范强行重命名。

### 1.3 路径引用约定

| 场景 | 写法 |
|------|------|
| 同目录 | `./Xxx` |
| 上一级 | `../Xxx` |
| 跨模块 | `@/components/foo/Xxx`（或项目配置的别名） |
| 共享类型 | 从公共类型目录或契约定义统一引入 |
| 上下文 / store | 从公开入口导入，不绕过约定的 provider/store 出口 |

### 1.4 结构验收清单（落地新功能时可对照）

- [ ] 无单文件独占无子内容的目录（除原则 8/9/10 下确有子模块情形）。
- [ ] 项目级共享在 `components/common/`，页面/模块级共享在对应 `.../common/`。
- [ ] `pages/` 仅放页面级组件；命名与项目既有约定一致（如 `*Page.tsx`、`views/*View.tsx`、`pages/<模块>/index.js` 等），复杂 UI 在 `components/`。
- [ ] `services/` / `api/` / `repositories/` 中的请求职责明确，组件未直接散落请求细节。
- [ ] `hooks/` 目录只放可复用逻辑，不把页面壳与展示结构混进 Hook。

---

## 2. 分层职责模式

### 2.1 Page / Component / Hook / Service 分工

| 层 | 职责 | 不应承担 |
|----|------|----------|
| `pages/` | 路由入口、页面编排、权限与布局接入 | 大量基础展示细节与重复表单控件 |
| `components/` | 可复用 UI 与交互片段 | 直接拼接口、散落跨页状态 |
| `hooks/` | 复用状态流、异步控制、副作用封装 | 页面结构与视觉布局 |
| `services/` | HTTP 调用、契约适配、错误映射 | JSX、DOM、组件状态 |
| `stores/` | 全局或跨页共享状态 | 页面私有临时态与一次性派生值 |

### 2.2 推荐编排方式

- 页面负责**组装**：路由参数、权限、页面级 loading/error、主要 section 排布。
- 组件负责**展示与局部交互**：接收明确 props，尽量减少对外部上下文的隐式依赖。
- Hook 负责**复用逻辑**：数据获取状态、筛选、分页、订阅、滚动、拖拽等。
- Service 负责**I/O 边界**：请求、响应、错误与契约类型，不把这些细节散落到页面里。

---

## 3. 常见模式

### 3.1 容器与展示分离

- 页面或容器组件负责数据装配、权限和状态流。
- 展示组件只关心 props、事件和局部 UI，不直接感知路由、鉴权和请求细节。

### 3.2 Provider 与全局状态边界

- Context / Provider 只承载**跨层级、跨页面、跨模块**共享的数据与动作。
- 页面私有临时态、局部 hover / open / draft 等，不要为此升级到全局 store。
- 全局状态暴露清晰入口；使用方不要绕过公开出口直接依赖内部实现。

### 3.3 请求与缓存边界

- 查询、突变、重试、取消、缓存键等策略集中在统一请求层或数据 Hook 中。
- 组件只消费“数据 + 状态 + 动作”，不直接处理底层 URL、headers、序列化细节。
- 涉及跨页面共享的请求状态时，优先沿用项目既有 Query/Store 方案，而不是新起一套缓存系统。

### 3.4 Error Boundary 落点

- Error Boundary 用于兜住**页面级、路由级、局部高风险区块**的渲染异常，不替代表单校验、接口错误文案或业务分支控制。
- 优先放在路由页、布局壳、异步组件边界或第三方复杂组件外层，不要把整个应用只包一个“全局唯一边界”后失去问题定位能力。
- fallback UI 保持可恢复：说明当前区域失败、提供重试或返回上一级入口，并保留必要日志/埋点出口。
- 基础展示组件应保持纯净，不主动内嵌 Error Boundary；由页面、布局或容器层决定边界粒度。

### 3.5 性能模式

- 路由级、大区块或低频功能优先使用 `lazy` / `Suspense` 做代码分割，避免首屏加载无关模块。
- 长列表、表格、日志流等高数量渲染场景，优先采用虚拟滚动或分页，而不是一次性渲染全部节点。
- `React.memo` 仅用于**已确认存在重复渲染成本**的稳定展示组件；若 props 每次都创建新引用，先解决数据流问题再考虑 memo。
- `useMemo` / `useCallback` 只服务于**昂贵计算、稳定依赖、下游确有收益**的场景；不要把它们当性能“保险丝”全量铺开。
- 优先通过缩小状态作用域、减少无意义上提、稳定 Provider value 与事件回调边界来控制重渲染，而不是事后堆叠微观优化。

### 3.6 通用组件库沉淀

- 当同一交互模式、表单片段、表格能力、空态/错误态、弹窗能力在多个页面重复出现时，应优先沉淀到项目内部通用组件层，而不是在各页面复制变体。
- 内部通用组件优先放在 `components/common/` 或 `components/common/widgets/`；对外暴露的是**项目自己的稳定 API**，而不是第三方组件库的原始细节。
- 推荐优先沉淀的对象：
    - `AppButton` / `AppModal` / `Drawer`
    - `FormField` / `SearchForm` / `FilterBar`
    - `DataTable` / `Pagination` / `EmptyState`
    - 统一的权限按钮、加载占位、错误兜底组件
- 组件库沉淀以**复用稳定、样式统一、无障碍一致、测试成本可控**为前提；只在一个页面出现的局部小组件不要过早上升为公共层。

### 3.7 组件库选型建议（新项目优先，非 review 阻塞项）

- **中后台 / 企业管理台**：优先 **Ant Design**；若团队已有 Arco 设计体系，可采用 **Arco Design**。这类场景更看重表单、表格、弹窗、权限与管理台效率。
- **Material 语义或既有 Material 体系项目**：可采用 **MUI**，前提是团队已经接受其视觉语言与组件 API 习惯。
- **高定制品牌化产品 / 自研设计系统**：优先选择 **Radix UI**、**Headless UI** 这类底层能力库，再由项目自己的样式层与通用组件层统一视觉。
- **已存在自研组件库**：以内部组件库为第一优先，第三方组件库只作为底层依赖或补位，不与内部 API 抢主导权。
- 默认**不要**在同一项目并行混用多套重型组件库；若确需引入第二套，必须明确边界与退出计划。

---

## 4. 遗留项目兼容说明

- 对 React 17、JavaScript、Umi、Ant Design 老项目，允许沿用 `pages/<模块>/index.js`、`layouts/`、`models/`、`services/` 与 `api/` 并存等历史结构，只要职责边界清晰。
- `models/` 可视为遗留项目里的状态层或领域状态层；新增代码应继续保持“状态收敛在 model，请求细节收敛在请求层”的边界，而不是把请求、映射和展示逻辑重新散落回页面与基础组件。
- `services/`、`api/`、`repositories/` 在不同项目中可视为等价的 I/O 边界命名；review 时判断的是“是否统一承接接口调用、契约适配与错误映射”，而不是目录名是否现代。
- 不为对齐本规则强行迁移到 `*Page.tsx`、`stores/`、`routes/`、Vite 或其他现代模板；新增功能优先顺着现有分层补齐，而不是并行再起一套第二结构。
- review 时优先判断 **页面/组件/Hook/请求层职责是否清晰、重复逻辑是否失控、公共组件边界是否合理**，而不是只按目录名或文件名机械判定。

---

## 5. 禁止事项

- **禁止**在页面、组件、Hook、service 之间来回复制同一段请求或状态逻辑。
- **禁止**把“一个页面专用的小逻辑”提炼成全局公共层，导致抽象过度。
- **禁止**组件绕过请求层直接 `fetch` / `axios` 拼 URL。
- **禁止**把路由参数、全局 store、Context、权限判断同时塞进基础组件，造成基础组件难复用。
- **禁止**在业务项目里默认混用多套重型第三方组件库，导致主题、交互与包体失控。
- **禁止**在页面层大量直接依赖第三方组件库原始 API，却不沉淀项目自己的通用组件边界。

---

## 参考

- [../common/patterns.md](../common/patterns.md)
- [coding-style.md](./coding-style.md)
- [testing.md](./testing.md)

---

**说明（第一篇）**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。

---

## 第二篇：组件与数据侧惯用模式

### React 惯用模式

**适用**：本规则约束 **React 设计模式的选型与实现**，包括组件组合、状态管理分类、URL 状态、数据共享、性能优化、并发模式与错误处理。不重复组件整体写法（见 `coding-style.md`）与 Hook 规范（见 `hooks.md`）。

**版本基线**：React **18**（并发渲染、自动批量更新、`createRoot`、`useTransition`、`useDeferredValue`）为主线；与 **React 17 及以下**有行为差异的条目，单独标注 `[≤17]` 与 `[18+]`。

**栈上下文**：Umi + Ant Design Pro 5.x；TypeScript 严格模式。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 模式选择 | 优先使用 **组合（Composition）**，避免过度继承与深层 HOC 嵌套；超过 3 层 HOC 时，**必须**改用 Hook 组合。 |
| 状态分类 | 严格区分并隔离 Server state、Client state、URL state 和 Form state；**禁止**将服务端状态复制（duplicate）到客户端 Store 中。 |
| URL 状态 | 可分享的状态（如筛选条件、分页、排序、当前 Tab）**必须**同步到 URL 中。 |
| Context 边界 | Context **禁止**用于替代局部 Props；只在跨组件树层级（≥ 3 层）或真正「全局共享」的数据才使用 Context。 |
| 渲染属性 | 逻辑复用优先 Hook，但当**行为共享而 DOM 结构多变**时，使用 Render Props 或 Slots；将键盘、焦点、ARIA 逻辑保留在无头（Headless）层。 |
| 状态共置 | 状态**必须**放在「需要它的最低层公共祖先」；通过推导（Derive values）计算状态，**禁止**存储多余的派生状态。 |
| 并发安全 [18+] | `useTransition` / `useDeferredValue` 标记的更新，不得依赖「更新完成的确切时机」；副作用不应写在渲染函数中。 |
| `memo` 使用 | `React.memo` / `useMemo` / `useCallback` **禁止**无脑全局套用；先 Profiler 定位瓶颈，再按需添加。 |
| 错误边界 | 每个**异步数据区域**和**独立功能模块**都**必须**用 `ErrorBoundary` 包裹，防止局部错误导致整页崩溃。 |
| 数据获取 | 优先使用成熟库（SWR / React Query）实现 SWR（Stale-While-Revalidate）模式，**禁止**手动封装复杂的缓存重发逻辑；并行加载独立数据，**禁止**父子组件瀑布流请求。 |

---

## 1. 组件组合模式（Composition）

### 1.1 Children 透传（Containment）

最基础的组合模式：父组件不关心子内容，通过 `children` 传递。

```tsx
// ✅ 通用容器组件：不关心内容
interface CardProps {
  title: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}

function Card({ title, extra, children }: CardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span>{title}</span>
        {extra}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

// 使用方决定内容
<Card title="用户信息" extra={<Button>编辑</Button>}>
  <UserProfile userId={userId} />
</Card>
```

**要点**：

- 容器组件只管「壳」（布局、样式、交互状态）；不关心 `children` 是什么。
- `children` 类型用 `React.ReactNode`（允许任意可渲染内容）；若要限制，用泛型约束。
- 相比 HOC，此模式更易读、更易追踪渲染树。

### 1.2 插槽与 Render Props（Named Slots / Render Props）

当行为（Behavior）需要共享，但标记（Markup）或视觉必须变化时，使用具名插槽或 Render Props。

```tsx
// ✅ 具名插槽：语义清晰
interface LayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

function PageLayout({ header, sidebar, footer, children }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <header>{header}</header>
      <aside>{sidebar}</aside>
      <main>{children}</main>
      {footer && <footer>{footer}</footer>}
    </div>
  );
}
```

**设计原则**：

- 保持键盘处理、ARIA 属性和焦点逻辑在无头（Headless）容器层中。
- **禁止** 用 `React.Children.toArray` + 类型判断做「魔法插槽」（难以追踪，TypeScript 无法校验）。

### 1.3 复合组件模式（Compound Components）

当相关联的 UI 共享状态与交互语义时，使用复合组件。相比于传递庞大的配置对象（Prop Drilling），这种模式对复杂组件更友好。

```tsx
// ✅ 复合组件：由父组件拥有状态，子组件通过 Context 消费
<Tabs defaultValue="overview">
  <Tabs.List>
    <Tabs.Trigger value="overview">概览</Tabs.Trigger>
    <Tabs.Trigger value="settings">设置</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview"><OverviewPanel /></Tabs.Content>
  <Tabs.Content value="settings"><SettingsPanel /></Tabs.Content>
</Tabs>
```

**设计原则**：
- 父组件（`Tabs`）拥有并管理状态。
- 子组件（`Tabs.Trigger`, `Tabs.Content`）通过 Context 隐式消费状态。
- 在构建复杂 Widget 时，优先采用此模式而非 Prop Drilling。

### 1.4 容器与展示组件分离（Container / Presentational Split）

通过分离数据层与渲染层，提升组件纯度与可测试性。

- **容器组件（Container components）**：负责拥有数据加载逻辑和副作用（Side effects）。
- **展示组件（Presentational components）**：只接收 props 并渲染 UI。
- 展示组件应当保持纯粹（Pure），无副作用，不直接发请求。

---

## 2. 状态管理与 URL 状态

### 2.1 状态分离与工具选型

在现代 React 中，必须将不同性质的状态区分对待，选用对应的工具：

| 关注点（Concern） | 推荐工具库（Tooling） | 场景说明 |
|-------------------|----------------------|----------|
| **Server state** (服务端状态) | TanStack Query, SWR, tRPC, `useModel`(Umi) | 缓存、异步、共享、后台刷新 |
| **Client state** (客户端状态) | Zustand, Jotai, signals, Context | UI 弹窗开关、当前拖拽项等全局临时状态 |
| **URL state** (路由状态) | search params, route segments | 刷新不丢失、可分享的视图参数 |
| **Form state** (表单状态) | React Hook Form, AntD `Form` | 字段校验、实时输入、脏检查 |

**核心纪律**：
- **禁止**将 Server state 复制（Duplicate）到客户端的 store（如 Redux/Zustand）中。使用专门的缓存查询库。
- 优先**推导值（Derive values）**，而不是在状态中存储冗余的计算结果。

### 2.2 URL 作为状态（URL As State）

将可分享的视图状态持久化到 URL 中。当用户复制链接发给同事，或刷新页面时，页面应当恢复原状。

必须存入 URL 的状态包括：
- 筛选条件（filters）
- 排序规则（sort order）
- 分页页码与条数（pagination）
- 当前激活的标签页（active tab）
- 搜索关键字（search query）

### 2.3 状态提升（Lifting State Up）

两个组件需要共享同一局部状态时，将状态移到**最近公共祖先**，再通过 props 向下分发。

```tsx
// ✅ 提升到公共父组件
function SearchPage() {
  const [query, setQuery] = useState('');

  return (
    <>
      <SearchBar value={query} onChange={setQuery} />
      <ResultList query={query} />
    </>
  );
}

// 子组件变为受控：只接收 props，不持有重复状态
function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}
```

---

## 3. 数据获取模式（Data Fetching）

### 3.1 Stale-While-Revalidate (SWR)

现代数据获取的标准模式：
- **立即返回缓存数据**（Stale data）。
- **在后台静默重新验证**（Revalidate）。
- 优先使用现成的库（如 `SWR`, `TanStack Query`, 或 Umi 的 `useRequest`），**禁止**手动封装此模式。

### 3.2 乐观更新（Optimistic Updates）

适合：点赞、收藏、状态切换等「即时反馈」操作。

实现步骤与原则：
1. **快照当前状态**（Snapshot current state）。
2. **应用乐观更新**（Apply optimistic update，立即修改 UI）。
3. **失败时回滚**（Roll back on failure）。
4. **抛出明显的错误反馈**（Emit visible error feedback when rolling back）。

```tsx
function useLike(postId: string) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);

  async function toggleLike() {
    // 1. 快照并乐观更新
    const prev = { liked, count };
    setLiked(!liked);
    setCount(c => liked ? c - 1 : c + 1);

    try {
      await likePost(postId, !liked);
    } catch {
      // 3 & 4. 失败回滚并提示
      setLiked(prev.liked);
      setCount(prev.count);
      message.error('操作失败，请重试');
    }
  }

  return { liked, count, toggleLike };
}
```

### 3.3 并行加载（Parallel Loading）

- **并行获取独立数据**（Fetch independent data in parallel），例如使用 `Promise.all` 或并发运行多个 SWR hooks。
- **避免父子请求瀑布流**（Avoid parent-child request waterfalls）。不要等父组件的接口返回后，才渲染子组件并触发子组件的接口（除非子组件接口依赖父组件结果）。
- **合理预取**（Prefetch）：当有充分理由时，预取用户很可能访问的下一个路由或状态数据。

### 3.4 基础请求模式与 Suspense [18+]

React 18 推荐将数据请求与 `Suspense` 集成，实现声明式 loading 状态。

```tsx
// ✅ 声明式数据获取：组件本身不处理 loading/error，由边界统一处理
function UserProfileSuspense({ userId }: { userId: string }) {
  // 假设 useUserSuspense 内部使用 use() 或 Suspense-compatible 的库
  const user = useUserSuspense(userId);
  return <UserProfileView user={user} />;
}

// 父组件：声明式地配置加载态与错误态
function UserProfileSection({ userId }: { userId: string }) {
  return (
    <ErrorBoundary fallback={<ErrorState />}>
      <Suspense fallback={<Skeleton active />}>
        <UserProfileSuspense userId={userId} />
      </Suspense>
    </ErrorBoundary>
  );
}
```

---

## 4. Context 模式

### 4.1 何时使用 Context

Context 解决「prop drilling」（多层透传）问题，**不是**状态管理的替代品。

```
正确使用 Context 的场景：
✅ 主题（theme）、语言（locale）——真正全局且低频变化
✅ 当前登录用户信息
✅ 复合组件内部共享状态（见 §1.3）
✅ 跨越 3+ 层的稳定配置

错误使用 Context 的场景：
❌ 高频更新的数据（会导致消费该 Context 的所有组件重渲染）
❌ 只有 1~2 层的 props 传递（直接传 props 即可）
❌ 替代服务端数据缓存（应当用 SWR/TanStack Query）
```

### 4.2 Context 分裂与读写分离

将「读数据」和「写数据」拆成两个 Context，避免只需要触发操作的组件因数据变化重渲染。

```tsx
// ✅ 分裂 Context：读写分离
interface ThemeState {
  theme: 'light' | 'dark';
}
interface ThemeDispatch {
  setTheme: (theme: 'light' | 'dark') => void;
}

const ThemeStateContext   = createContext<ThemeState   | null>(null);
const ThemeDispatchContext = createContext<ThemeDispatch | null>(null);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const dispatch = useMemo(() => ({ setTheme }), []);

  return (
    <ThemeStateContext value={{ theme }}>
      <ThemeDispatchContext value={dispatch}>
        {children}
      </ThemeDispatchContext>
    </ThemeStateContext>
  );
}
```

---

## 5. 高阶组件模式（HOC）

> **现状**：HOC 在 React Hooks 普及后已大幅退潮。新功能优先用自定义 Hook；仅在需要附加横切关注点（如全局鉴权拦截）或第三方库强要求时使用。

**HOC 编写规范**：
- 必须透传 ref（用 `forwardRef`）。
- 必须透传原有 Props 类型。
- 必须设置 `displayName` 以利于调试。
- **禁止** 在 render 函数中动态定义 HOC（每次渲染产生新组件类型，状态全丢）。

---

## 6. 性能优化模式

### 6.1 记忆化（Memoization）决策树

```
组件重渲染是否造成可感知的性能问题？
  ├── 否 → 不要 memo/useMemo/useCallback（保持代码简洁）
  └── 是 → 用 React DevTools Profiler 定位
            ├── 父组件频繁更新，但子组件 props 不变 → React.memo
            ├── 传给子组件的对象/数组每次新建 → useMemo
            └── 传给子组件的回调函数每次新建 → useCallback
```

### 6.2 代码分割与懒加载

```tsx
// ✅ 路由级懒加载（Umi 框架自动处理，无需手动）
// ✅ 组件级懒加载：重型组件（图表、富文本编辑器）
const RichEditor = lazy(() =>
  import('@/components/RichEditor').then(m => ({ default: m.RichEditor }))
);

function ArticleEdit() {
  const [showEditor, setShowEditor] = useState(false);
  return (
    <>
      <Button onClick={() => setShowEditor(true)}>打开编辑器</Button>
      {showEditor && (
        <Suspense fallback={<Spin />}>
          <RichEditor />
        </Suspense>
      )}
    </>
  );
}
```

### 6.3 虚拟化长列表

超过 **100 行**的列表必须虚拟化，使用 Ant Design ProTable 的 `virtual` 属性，或 `react-window`，避免 DOM 节点过多。

---

## 7. 并发模式模式 [18+]

### 7.1 useTransition：标记非紧急更新

将「慢更新」标记为 transition，让「紧急更新」（如用户输入）保持响应。

```tsx
function SearchPage() {
  const [query, setQuery]           = useState('');
  const [results, setResults]       = useState<Result[]>([]);
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setQuery(value);  // 紧急：立即更新输入框

    startTransition(() => {
      // 非紧急：搜索结果更新可以被打断
      setResults(searchSync(value));
    });
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <Spin size="small" />}
      <ResultList results={results} />
    </>
  );
}
```

### 7.2 useDeferredValue：延迟派生值

适合：将「派生的昂贵渲染」推迟，让输入层保持响应。

```tsx
function FilterableTable({ data }: { data: Row[] }) {
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);

  // filtered 使用 deferredFilter，昂贵计算可被推迟
  const filtered = useMemo(
    () => data.filter(row => row.name.includes(deferredFilter)),
    [data, deferredFilter],
  );

  const isStale = filter !== deferredFilter;

  return (
    <>
      <Input value={filter} onChange={e => setFilter(e.target.value)} />
      <div style={{ opacity: isStale ? 0.7 : 1 }}>
        <DataTable rows={filtered} />
      </div>
    </>
  );
}
```

**`useTransition` vs `useDeferredValue`**：
- 控制触发更新的代码 → `useTransition`
- 只能拿到一个值（来自 props/context） → `useDeferredValue`

---

## 8. 错误处理模式

### 8.1 Error Boundary（错误边界）

React 唯一能捕获**渲染阶段**错误的机制。每个异步区域和独立功能模块都必须有边界。

```tsx
import { ErrorBoundary } from 'react-error-boundary';

// 边界粒度建议：
// 页面级（路由切换时重置）
//   └── 功能模块级（独立可重试）
//         └── 数据请求区域级（Suspense + ErrorBoundary 配对）
```

---

## 9. 表单模式（Ant Design Pro 场景）

### 9.1 受控表单（Form + useForm）

```tsx
// ✅ AntD 表单标准模式
function UserEditForm({ userId, onSuccess }: UserEditFormProps) {
  const [form] = Form.useForm<UserFormValues>();
  // 结合异步包装执行
  const { loading, execute: submitForm } = useAsyncAction(async () => {
    const values = await form.validateFields();
    await updateUser(userId, values);
    message.success('保存成功');
    onSuccess();
  });

  return (
    <Form form={form} layout="vertical">
      <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Button type="primary" loading={loading} onClick={submitForm}>保存</Button>
    </Form>
  );
}
```

### 9.2 表单与列表联动（QueryFilter + ProTable）

标准查询模式：QueryFilter 驱动 ProTable。在 Umi 项目中通常直接通过 `<ProTable>` 的 `request` 函数结合 `actionRef` 解决。

---

## 10. 版本差异速查表

| 特性 | React 16 | React 17 | React 18 | React 19 |
|------|----------|----------|----------|----------|
| 渲染入口 | `ReactDOM.render` | `ReactDOM.render` | **`createRoot`**（必须）| `createRoot` |
| 自动批量更新 | 仅事件处理器内 | 仅事件处理器内 | **全场景自动批处理** | 全场景 |
| 并发模式 | 实验性 | 实验性 | **正式发布** | 正式 |
| `useTransition` | ❌ | ❌ | ✅ | ✅ |
| `useDeferredValue` | ❌ | ❌ | ✅ | ✅ |
| `useId` | ❌ | ❌ | ✅ | ✅ |
| Suspense 数据获取 | ❌ | ❌ | ✅（实验性） | ✅ |
| React Compiler | ❌ | ❌ | ❌ | ✅（opt-in） |

> **[17 升 18 重点]**：
> 1. `ReactDOM.render` → `createRoot`：必须修改入口文件。
> 2. 自动批处理扩展：原本在 `setTimeout` / `Promise` 里的多次 `setState` 不批处理（≤17），React 18 起自动批处理；若需退出批处理，用 `flushSync`。
> 3. 严格模式（StrictMode）在 React 18 中会对每个组件**额外调用一次** effect 的 mount/unmount。

---

## 快速模式选择指南（AI 自检）

```
需要复用 UI 结构？
  └── 使用 children 透传 / 插槽模式

组件需要加载数据和处理副作用？
  └── 拆分为 容器组件(Container) + 展示组件(Presentational)

状态管理选型？
  ├── 服务端接口缓存 → SWR / TanStack Query / useModel
  ├── 局部表单脏检查 → React Hook Form / AntD Form
  ├── 可分享/刷新不丢的视图参数 → URL Search Params
  └── 全局临时状态 → Zustand / Jotai / Context

父子强相关、共享内部状态？
  └── 复合组件模式（Compound Components）

跨 3+ 层传数据、低频变化？
  └── Context（读写分离）

数据请求瀑布流？
  └── 必须改为并行加载 (Promise.all / parallel queries)

用户输入期间的昂贵更新 [18+]？
  └── useTransition / useDeferredValue

性能瓶颈（Profiler 确认后）？
  └── React.memo + useCallback/useMemo
```

---

**说明（第二篇）**：与 `coding-style.md`、`hooks.md` 配合使用；若与项目 `AGENTS.md` 冲突以**项目侧**为准。

### 参考（第二篇）

- [coding-style.md](./coding-style.md)
- [hooks.md](./hooks.md)