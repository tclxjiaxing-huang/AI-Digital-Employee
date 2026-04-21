# Vue 参考索引（`references/vue/`）

本目录存放 **Vue 技术栈的参考说明**，供前端实现时按需查阅：拆组件、选状态、写表单、补测试等。  
**硬性约束**以插件仓库 [`rules/vue/`](../../../../rules/vue/) 与业务项目 `AGENTS.md` 为准；本目录内容与 `rules/` 冲突时，**以 `rules/` 与项目侧为准**。

---

## 规范与基线（与 `rules/vue/` 对齐）

以下文件为 **规则向** 长文，结构与插件侧 `rules/vue/*.md` 对应，便于在技能/会话中就近引用（当前权威正文在 `rules/vue/` 目录）。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [coding-style.md](../../../../rules/vue/coding-style.md) | `.vue` SFC 的 **template / script / style** 分节、组合式 API、Props、拆分与样式等**编码风格基线**。 | 写/改组件、定 Props、处理样式与拆分时。 |
| [hooks.md](../../../../rules/vue/hooks.md) | 改动 `.vue` 后的 **自检与质检**：对照 coding-style、跑 lint/类型与相关测试。 | 提交前自检、补交付前检查清单时。 |
| [patterns.md](../../../../rules/vue/patterns.md) | **SFC 基本结构**：三块顺序、`<script setup>` 内推荐代码顺序等。 | 新建/调整 `.vue` 顶层结构、统一块顺序时。 |
| [security.md](../../../../rules/vue/security.md) | Vue / 浏览器侧 **安全**：`v-html`、动态属性与外链、令牌与存储、**review 关注点**。 | 渲染用户内容、外链、过安全/评审时。 |
| [testing.md](../../../../rules/vue/testing.md) | **测试约定**（若文件为空或占位，以业务仓库测试规范与 `AGENTS.md` 为准）。 | 补组件/页面测试、对齐测试链时。 |

---

## 场景参考（选型与模式，非替代 `rules/`）

以下文件为 **场景化参考**，帮助快速判断「目录怎么划」「模块边界怎么定」；单文件内写法仍以 `rules/vue/coding-style.md` 等为准。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [project-structure.md](./project-structure.md) | **项目层级与模块边界**：目录、命名、`views` / `components` / `composables` 等职责与路径引用（Vite + Vue 3 示例树）。 | 新建目录、划模块边界、约定别名与引用路径时。 |

---

**说明**：若本索引与 `AGENTS.md` 或业务书面配置冲突，以**项目侧**为准。
