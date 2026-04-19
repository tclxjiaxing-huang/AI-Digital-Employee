---
description: React 技术栈项目层级规范（目录、命名、路径、模块边界）；组件内 Props、Hook、Effect、样式见同目录 coding-style.md
globs: /**/*.{js,jsx,ts,tsx}
alwaysApply: false
---

# React 技术栈项目层级规范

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

**说明**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。
