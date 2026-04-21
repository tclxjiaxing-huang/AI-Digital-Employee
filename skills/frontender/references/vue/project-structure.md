---
description: Vue 技术栈项目层级规范（目录、命名、路径）；Props/SFC/样式见同目录 coding-style.md
---

# Vue 技术栈项目层级规范

**适用**：本规则约束 **前端工程目录、命名、模块边界与路径引用**，不规定单文件内的具体写法。组件内 **Props、`<script>` 顺序、v-model、异步、模板与样式** 等，见同目录 **`coding-style.md`**。

**路径**：本规则通过 **globs** 绑定到常见 **`src/` 源码树**（含子路径）。若前端根目录不叫 `src/`（如 `client/src/`），请修改 frontmatter **`globs`** 以匹配实际结构。

**栈（示例）**：Vue 3 + Vite；与具体业务无关，以下以 **`src/`** 为前端源码根示意。

---

## 1. 目录、命名与模块边界

### 1.1 核心原则

1. **单文件不建夹**：若目录内**仅一个** `.vue` 且无同目录子模块，应 **flatten** 到父级，避免 `Foo/Foo.vue` 式独占空壳目录。
2. **组件大驼峰、文件夹小驼峰**：所有 `.vue` 文件使用 **PascalCase**，**禁止**单个单词作组件名；文件夹使用 **camelCase**。
3. **views 只放页面组件**：`src/views` 仅存放页面级组件；站点有多少个可视页面，原则上对应多少个页面文件，命名加后缀 **`View`**，例如 `HomeView.vue`。
4. **组件单一职责**：每个组件只负责一项功能；多职责时拆子组件或 **composables**。
5. **页面子组件归属**：某页面抽出的子组件放在 `components/` 下**对应该页面（或功能模块）**的小驼峰目录中，例如 `components/homeView/HomeHeader.vue`。
6. **团队级共享组件**：可跨项目/团队复用的基础组件 → `common/widgets`（或团队约定等价路径）。
7. **项目级共享组件**：跨页面、跨模块复用 → `components/common/`。
8. **页面/模块内共享**：同一功能模块内多处复用 → 该模块目录下的 `common/`，例如 `components/homeView/common/`。
9. **子组件再拆分**：子组件需继续拆分时，在其旁建**同名小驼峰文件夹**，例如 `components/homeView/homeHeader/UserInfo.vue`。
10. **辅助文件跟随主组件**：某 `.vue` 的专属工具函数、类型、常量等，放在同目录下与组件同名的小驼峰文件夹中，例如 `elements/elementText/elementTextMeasure.ts`。
11. **引用路径**：跨模块引用优先使用项目别名（如 `@/`），与同仓库既有习惯一致。

### 1.2 基础目录结构

与具体业务无关；项目路径以仓库 **AGENTS.md** 或实际 `src/` 为准。下表为常见 **Vite + Vue 3** 前端根目录示意：**入口 / 路由 / 状态 / 接口 / 工具** 与 **views / components** 的职责边界应一致；若使用 Monorepo 或 `client/` 子目录，将 `src/` 换为实际前端根即可。

```
src/                                # 项目文件，以实际项目命名为准
├── main.ts                         # 应用入口：createApp、全局插件、样式、挂载 #app
├── App.vue                         # 根组件：布局壳、RouterView、全局级 UI（宜保持精简）
├── router/                         # 路由：路由表、懒加载、导航守卫（与页面一一对应时路由 path/name 宜可读）
│   └── index.ts
├── stores/                         # 状态管理（如 Pinia）：按域/功能拆分 store，避免单文件巨型 state
│   └── userStore.ts
├── repositories/                   # 接口管理：HTTP 调用、API 封装、与后端契约对齐（组件不直接拼 URL）
│   └── userRepository.ts
├── utils/                          # 工具：纯函数、格式化、与环境无关的 helpers（业务强相关逻辑优先 composables）
│   └── formatDate.ts
├── views/                          # 仅页面组件，命名 *View.vue
│   ├── HomeView.vue
│   └── AboutView.vue
├── components/
│   ├── common/                     # 原则 7：跨页面、跨模块复用
│   │   ├── AppModal.vue
│   │   ├── DataTable.vue
│   │   └── widgets/                # 原则 6：跨团队/跨项目级基础组件
│   │       └── TSelect.vue
│   ├── homeView/                   # 原则 5：小驼峰，对应某页/某功能模块
│   │   ├── HomeHero.vue
│   │   ├── HomeHeader.vue
│   │   ├── common/                 # 原则 8：仅本模块内多处复用
│   │   │   └── HomeChip.vue
│   │   └── homeHeader/             # 原则 9：子组件再拆分
│   │       └── UserInfo.vue
│   └── elements/
│       ├── ElementText.vue         # 原则 10：主组件与同目录并列
│       └── elementText/            # 专属辅助文件（ts/常量等）
│           ├── elementTextMeasure.ts
│           └── elementTextHighlightRects.ts
└── composables/                    # 原则 4：可复用逻辑（可选目录）
    ├── common/
    │   └── useScroll.ts
    └── homeView/
        ├── common/
        │   └── useDrag.ts
        └── useHomeScroll.ts
```

| 目录/文件 | 职责摘要 |
|-----------|----------|
| `main.ts` | 创建应用实例、注册 `router`/`pinia` 等插件、引入全局样式、挂载到 DOM。 |
| `App.vue` | 根模板与顶层布局；复杂业务 UI 下沉到 `views/` / `components/`。 |
| `router/` | 路由定义与守卫；页面级代码分割（`import()`）路径与 `views/` 命名对齐。 |
| `stores/` | 全局/跨组件状态；异步数据流经 `repositories/` 或统一封装后再写入 store。 |
| `repositories/` | 接口层：请求方法、路径与类型定义；便于 Mock、替换实现与契约测试。 |
| `utils/` | 无 UI、可单测的通用工具；与某一页强绑定的逻辑放对应 `composables/` 或组件旁。 |

若团队已采用 **`store/`**（单数）等历史目录名，与上表 **`stores/`** 视为**等价职责**，以仓库既有结构为准，不必为对齐规范强行重命名。

### 1.3 路径引用约定

| 场景 | 写法 |
|------|------|
| 同目录 | `./Xxx.vue` |
| 上一级 | `../Xxx.vue` |
| 跨模块 | `@/components/foo/Xxx.vue`（或项目配置的别名） |
| provide/inject 的 key | 从提供方组件 `export` |

### 1.4 结构验收清单（落地新功能时可对照）

- [ ] 无单文件独占无子内容的目录（除原则 8/9 下的同名子目录等有子模块情形）。
- [ ] 项目级共享在 `components/common/`，页面/模块级共享在对应 `.../common/`。
- [ ] `src/views` 仅页面级 `*View.vue`，复杂 UI 在 `components/`。

---

**说明**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。
