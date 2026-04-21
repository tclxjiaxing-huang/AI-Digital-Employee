---
description: React 项目结构参考（现代 SPA 与遗留管理台的目录分层、命名习惯、职责边界）
---

# React 技术栈项目结构参考

**定位**：本文件属于 `skills/frontender/references/react/` 的**补充参考层**，用于说明 React 项目常见的目录分层、命名习惯与职责边界。**不是**硬性规则；硬约束以 `rules/react/`、`rules/common/` 与业务仓库 `AGENTS.md` 为准。

---

## 快速导航

### 什么时候读本文件

- 需要新建模块、拆目录、判断共享目录边界
- 需要识别遗留 React / Umi / 管理台项目的历史结构是否合理
- 需要知道“目录名不同但职责其实等价”时该如何判断

### 对应权威规则

- 目录、命名、模块边界的硬约束以 `rules/react/patterns.md` 为准
- 组件内写法以 `rules/react/coding-style.md`、`rules/react/hooks.md` 为准
- 本文件提供的是**结构示意、历史项目兼容方式与判断案例**

---

## 1. 定位与适用范围

- 适用于：React 单页应用、Vite React、Next.js/Remix/Umi 项目、带独立前端目录的管理台项目。
- 若项目使用 Next.js、Remix 或 Monorepo，请保留本文件中的**职责边界**，并按框架约定调整实际目录。
- 若业务仓库已有稳定结构，优先沿用项目现状，不为“对齐参考”强行迁目录。
- 不要把目录名本身当成唯一标准；很多项目只是命名不同，职责仍然等价。

---

## 2. 核心原则

- 页面负责组装，组件负责展示，Hook 负责复用逻辑，Service 负责 I/O 边界。
- 项目级共享与页面级共享要分开，避免一上来就把所有东西做成全局公共组件。
- 目录结构服务于**可定位、可维护、可复用**，而不是追求“层越多越专业”。
- 目录名首先跟随项目现状；若无既有样例，再按本文件建立新的约定。
- 请求、契约、状态、测试要有明确归属，避免“每个组件都自己带一套”。

---

## 3. 常见目录结构示意

### 3.1 现代 React 项目常见示意

```text
src/
├── main.tsx
├── App.tsx
├── layouts/
├── routes/
├── pages/
├── components/
├── hooks/
├── services/
├── stores/
├── utils/
├── constants/
├── types/
├── assets/
└── test/
```

### 可按项目情况补充

- 是否存在 `features/` / `modules/`
- 是否存在 `providers/`
- 是否存在 `lib/` / `repositories/` / `api/`
- 是否存在 `app/`（框架约定）

### 一份更完整的现代示意

```text
src/
├── main.tsx
├── App.tsx
├── layouts/
│   ├── AppShell.tsx
│   └── AuthLayout.tsx
├── routes/
│   ├── index.tsx
│   └── guards/
├── pages/
│   ├── homePage/
│   │   ├── HomePage.tsx
│   │   └── __tests__/
│   └── settingsPage/
│       └── SettingsPage.tsx
├── components/
│   ├── common/
│   │   ├── AppModal.tsx
│   │   ├── EmptyState.tsx
│   │   └── widgets/
│   ├── homePage/
│   │   ├── HomeHero.tsx
│   │   ├── HomeSummary.tsx
│   │   └── common/
│   └── forms/
│       ├── TextField.tsx
│       └── SelectField.tsx
├── hooks/
│   ├── common/
│   │   ├── useDebounce.ts
│   │   └── useScrollLock.ts
│   └── homePage/
│       └── useHomeFilters.ts
├── services/
│   ├── httpClient.ts
│   ├── authService.ts
│   └── userService.ts
├── stores/
│   ├── authStore.ts
│   └── uiStore.ts
├── utils/
│   ├── formatDate.ts
│   └── groupBy.ts
├── constants/
│   └── routes.ts
├── types/
│   ├── api.ts
│   └── user.ts
└── test/
    ├── renderWithProviders.tsx
    ├── msw/
    └── e2e/
```

### 3.2 遗留管理台 / Umi 类项目常见示意

```text
src/
├── app.tsx
├── layouts/
│   └── BasicLayout.jsx
├── models/
│   ├── user.js
│   └── common.js
├── pages/
│   ├── dashboard/
│   │   ├── index.js
│   │   ├── index.less
│   │   └── components/
│   └── user/
│       ├── index.jsx
│       └── service.js
├── components/
│   ├── index.js
│   ├── common/
│   └── forms/
├── services/
├── api/
├── hooks/
├── utils/
└── enums/
```

- `pages/<模块>/index.js`、`index.less`、`components/` 并存，是很多管理台项目的历史写法，本身不是问题。
- `models/`、`services/`、`api/` 同时存在也可以接受，关键是职责不要打架：例如 `models/` 负责状态与异步流程，`services/` / `api/` 负责请求出口。
- `components/index.js` 作为共享组件聚合出口也常见，只要不会把页面私有组件误导出到全局即可。
- 对这类项目，优先判断**职责边界是否清楚**，而不是强行迁成现代模板。

---

## 4. 各目录职责

### `pages/`

- 放页面级组件、路由入口、页面编排逻辑。
- 负责组装：路由参数、权限入口、页面级 loading / error / empty 状态。
- 不建议堆大量基础 UI 细节；复杂展示块应下沉到 `components/`。
- 遗留项目中若使用 `pages/<模块>/index.js`、`views/`、框架约定式页面文件，职责判断仍然相同。

### `components/`

- 放共享 UI、局部交互片段、可复用展示模块。
- 可按 `common/`、页面名、功能名分层。
- 页面专属组件优先就近放置在页面对应目录下，减少全局组件膨胀。

### `hooks/`

- 放可复用状态流、副作用封装、页面辅助逻辑。
- 不放完整页面结构与大量展示 JSX。
- 若 Hook 只服务单页面，可放对应页面子目录；跨页面复用再提升到 `common/`。

### `services/`

- 放请求方法、接口封装、契约适配、错误映射。
- 不在组件里到处拼 URL。
- `services/`、`api/`、`repositories/` 在不同项目里是**等价职责**，关键是统一出口。

### `stores/`

- 放全局或跨页面共享状态。
- 不把局部 hover/open/draft 之类临时态上升为全局状态。
- 全局 store 暴露清晰入口，避免业务方直接依赖内部细节。

### `layouts/`

- 放应用壳、认证壳、后台布局、带侧边栏的复用布局。
- 不要把纯页面内容塞进 layout，让 layout 失去通用性。

### `test/`

- 放公共测试工具、mock server、fixture builders、E2E 目录等。
- 组件或页面就近测试可放源文件同级 `__tests__/`，公共测试基础设施放统一测试目录。

### `types/`

- 放共享类型、契约类型、展示模型类型。
- 与单个组件强绑定的临时类型，优先就近放在组件文件旁。

### `utils/`

- 放无 UI、可复用、可单测的纯函数。
- 与请求、状态、副作用强绑定的逻辑不要放到 `utils/` 里“图省事”。

### `constants/`

- 放路由常量、枚举映射、配置常量、尺寸阈值等。
- 避免把业务判断逻辑写进常量文件。

---

## 5. 命名与路径约定

- 新项目若无既有约定，页面组件可使用 `*Page.tsx`；若项目历史上使用 `*View.tsx`、`pages/<模块>/index.js` 或框架约定式页面文件，与项目现状保持一致。
- React 组件使用 `PascalCase`，Hook 使用 `useXxx.ts`。
- 文件夹建议使用 `camelCase`，与现有仓库习惯一致。
- 跨模块引用优先使用项目别名（如 `@/`），减少深层相对路径。
- 页面目录可与页面组件同名，例如 `pages/homePage/HomePage.tsx`；若只有单文件且没有子模块，也可以直接平铺。
- 测试文件命名建议与源文件一致，例如 `UserTable.test.tsx`、`useUserSearch.test.ts`。

### 命名建议矩阵

| 对象 | 推荐命名 |
|------|----------|
| 页面组件 | `HomePage.tsx` |
| 普通组件 | `UserCard.tsx` |
| Hook | `useUserSearch.ts` |
| Service | `userService.ts` |
| Store | `authStore.ts` |
| 测试文件 | `UserCard.test.tsx` / `authStore.test.ts` |

---

## 6. 测试文件放置建议

- 与源文件同目录放 `__tests__/`，适合组件和 Hook。
- 公共测试工具集中在 `src/test/` 或项目约定目录。
- 页面级集成测试与 E2E 可分层放置，不要全部混在组件测试目录里。
- 若项目当前还没有稳定自动化测试目录，不必为对齐参考强行迁目录；先保持“新增测试能被稳定找到和运行”即可。

### 常见放置方式

| 方式 | 适用场景 |
|------|----------|
| `同目录 + __tests__/` | 组件、Hook、本地辅助模块 |
| `同目录 + *.test.tsx` | 文件少、查找成本低的小模块 |
| `src/test/` | 公共渲染工具、MSW、fixture builders |
| `e2e/` 或 `test/e2e/` | Playwright / Cypress 端到端脚本 |

---

## 7. 常见坏味道

- 页面、组件、Hook、Service 同时包含一份相同的请求逻辑。
- 基础组件偷偷依赖路由参数、全局 store 或权限上下文。
- 只因为“可能未来会复用”，就把页面私有逻辑提成全局公共层。
- 为单个文件单独建空壳目录，形成 `Foo/Foo.tsx` 式结构噪音。
- 组件、页面、service、store 的命名风格互不一致，导致一眼看不出职责。
- 把请求、缓存、映射、展示、测试数据都塞进一个 `index.tsx`。

### 识别信号

- 一个页面文件超过数百行，还同时包含大量请求、转换和局部组件。
- `components/common/` 越来越大，但里面多数组件只被一个页面使用。
- `utils/` 开始出现请求、路由、store 访问、DOM 操作等副作用逻辑。

---

## 8. 何时按项目现状优先

- 项目已有稳定的 `features/`、DDD 前端分层或框架路由结构。
- 团队对 `store/`、`api/`、`repositories/` 等目录已有长期约定。
- 改目录会造成大范围无关 diff，影响当前需求交付。

### 推荐做法

- 新功能按项目当前层次延续，而不是顺手“顺便重构目录”。
- 若现有结构确实混乱，优先在需求之外单独提出目录整理任务。
- 若项目没有明确约定，再按本文件建立新的稳定样例。

---

## 9. 结构落地检查清单

- [ ] 页面、组件、Hook、Service、Store 的职责边界可一眼看懂
- [ ] 项目级共享组件与页面级组件已区分
- [ ] 请求没有散落在多个页面和基础组件里
- [ ] 测试基础设施与业务源码职责分明
- [ ] 新增目录遵循项目现状或本文件建立的命名模式
- [ ] 没有为了“未来复用”而过早做成全局公共层

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/react/` 或业务方最新书面配置冲突，以**项目侧**为准。
