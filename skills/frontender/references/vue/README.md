# Vue 参考索引（`references/vue/`）

本目录存放 **Vue 技术栈的参考说明**，供前端实现时按需查阅。索引分两类：**规范与基线**（插件 `rules/vue/`）、**技术栈规范**（本目录 `references/vue/`）。  
**硬性约束**以 [`rules/vue/`](../../../../rules/vue/) 与业务项目 **`AGENTS.md`** 为准；`references/` 与 `rules/` 冲突时，**以 `rules/` 与项目侧为准**。

---

## 规范与基线（`rules/vue/`）

以下文件位于插件 **`rules/vue/`**（相对本 README：`../../../../rules/vue/`），为 **规则向基线**。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [coding-style.md](../../../../rules/vue/coding-style.md) | **Vue 编码风格（团队基线）**：`.vue` SFC 的 **template / script / style**、组合式 API、Props、`v-model`、拆分与样式等。 | 写/改组件、定 Props、处理样式与拆分时。 |
| [patterns.md](../../../../rules/vue/patterns.md) | **SFC 基本结构**：三块顺序、`<script setup>` 内推荐代码顺序等；与 **`coding-style.md`** 分工为结构 vs 风格细节。 | 新建/调整 `.vue` 顶层结构、统一块顺序时。 |
| [hooks.md](../../../../rules/vue/hooks.md) | **AI 编码流程 / 交付质检**（**不是** 组合式 API 或生命周期「钩子」专文）：约定改动 `.vue` 后应对照 **`coding-style.md`**、执行 **lint / 类型 / 相关测试** 等步骤。与 Git hooks 同名不同义。 | 提交前自检、补交付前检查清单、与 AI 协作收尾时。 |
| [security.md](../../../../rules/vue/security.md) | **Vue / 浏览器安全**：`v-html`、动态属性与外链、令牌与存储、**review 关注点**；**前端校验不替代服务端边界**。 | 渲染用户内容、外链、过安全/评审时。 |
| [testing.md](../../../../rules/vue/testing.md) | **测试约定**（若文件为空或占位，以业务仓库测试规范与 **`AGENTS.md`** 为准）。 | 补组件/页面测试、对齐测试链时。 |

---

## 技术栈规范（`references/vue/`）

以下文件位于 **`references/vue/`**（与本 README 同目录，`./`），为 **Vue 技术栈实现参考**；细则与上节 **`rules/vue/`** 冲突时以上节与项目为准。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [project-structure.md](./project-structure.md) | **项目层级与模块边界**：目录、命名、`views` / `components` / `composables` / `repositories` / `stores` 等职责与路径引用（Vite + Vue 3 示例树）。 | 新建目录、划模块边界、约定别名与引用路径时。 |
| [components.md](./components.md) | **Vue 组件写法规范**：SFC 与 `<script setup>` 组织、模板与事件、Props/`v-model`、与 **`rules/vue/`** 的衔接说明。 | 编写、拆分或评审 `.vue` / 组件 API 与结构时。 |
| [repositories.md](./repositories.md) | **接口（数据访问层）写法规范**：`baseAPI` 与 repository 分层、REST 封装、存量项目风格对齐等。 | 封装请求、对齐 DTO/仓库层命名与错误处理时。 |
| [router.md](./router.md) | **Vue Router 写法规范**：`createRouter`、懒加载、导航守卫与 `meta` 等。 | 配置路由表、导航守卫、懒加载与权限相关路由时。 |
| [store-pinia.md](./store-pinia.md) | **Pinia Store 写法规范**（新项目优先）。 | 项目采用 Pinia 时，定义 store、组合式用法与持久化等约定时。 |
| [store-vuex.md](./store-vuex.md) | **Vuex Store 写法规范**（存量项目）。 | 项目采用 Vuex 时，定义模块、mutation/action 与使用边界时。 |

---

**说明**：

- 若本索引与 `AGENTS.md` 或业务书面配置冲突，以**项目侧**为准。
- **老项目 / 存量项目**：若业务仓库**已有**独立的编码规范（成文文档或长期形成的团队惯例），实现时以**对齐同仓库既有代码与项目文档**为主，**无需**再逐项查阅本索引中的 `rules/vue/`、`references/vue/` 插件规范（除非 PRD、审查或项目流程明确要求对照）。
