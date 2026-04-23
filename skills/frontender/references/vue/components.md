---
description: Vue 单文件组件（SFC）写法参考；硬性约束见 rules/vue/coding-style.md 与 patterns.md
---

# Vue 组件写法规范（参考）

**定位**：本文件是 **`references/vue/`** 下的实现参考，便于在技能/会话中快速对齐写法。  
**权威**：与插件侧 **[`rules/vue/coding-style.md`](../../../../rules/vue/coding-style.md)**（风格与质量）、**[`rules/vue/patterns.md`](../../../../rules/vue/patterns.md)**（SFC 块顺序）、**[`project-structure.md`](./project-structure.md)**（目录与命名）冲突时，**以 `rules/vue/` 与项目 `AGENTS.md` 为准**。  
**官方**：Vue 3 推荐在 SFC 中使用 **组合式 API** 与 **`<script setup>`**，说明见 [Single-File Components](https://vuejs.org/guide/scaling-up/sfc.html) 与 [\<script setup\>](https://vuejs.org/api/sfc-script-setup.html)。

---

## 1. 单文件结构（SFC）

- **块顺序**（固定）：`<template>` → `<script setup lang="ts">` → `<style>`（无样式可省略）；不要把 `<style>` 插在 template 与 script 之间。详见 **`patterns.md`**。
- **缩进**：与仓库约定一致（插件基线为 **4 空格**）；`<script>` / `<style>` 块内首行顶格，不再整体多缩进一层。
- **拆分**：单文件模板或逻辑过长时 **拆子组件或 composables**，避免单文件无限膨胀。

---

## 2. `<template>`

- 布局优先 **语义化标签**（`main`、`section`、`nav` 等）；能用语义标签时避免纯 `div` 堆叠。
- **事件处理函数**在脚本中统一 **`handle` + 语义**（如 `handleSubmit`），模板绑定名与脚本一致（与 **`coding-style.md`** 一致）。
- **`v-html`**、动态 `href`/`src` 等涉及安全；渲染用户内容前对照 **[`rules/vue/security.md`](../../../../rules/vue/security.md)**。

---

## 3. `<script setup lang="ts">`

### 3.1 推荐组织方式

- **顺序**：`import` → `defineProps` / `defineEmits`（及 `defineModel` 等宏，若使用）→ **按业务功能聚合** 的 `ref` / `reactive` / `computed` / `watch` / 方法；同一功能的变量与函数写在一起，可用简短 `// === 功能 ===` 分段。**禁止**「变量全堆顶部、方法全沉底部」等与功能割裂的排列。
- **生命周期**：`onMounted`、`onUnmounted` 等与 Vue 文档顺序一致；与 KeepAlive 相关的 `onActivated` / `onDeactivated` 放在同一段并保持可读顺序（见 **`patterns.md`** 表格）。

### 3.2 Props 与事件

- **禁止在子组件内直接改写 props**；需同步父组件时用 **`emit`** 或 **`v-model` / `v-model:xxx`**。
- **`v-model` / `v-model:xxx`**：对外暴露时优先用 **`computed({ get, set })`**，在 `set` 里统一 `emit('update:xxx', value)`，避免多处散落 `emit`（与 **`coding-style.md`** 一致）。
- **Vue 3.5+**：支持从 `defineProps` 返回值 **解构且仍保持响应式**；在 **3.4 及以下** 用类型声明 props 的默认值时，需 **`withDefaults(defineProps<...>(), { ... })`**。团队统一 Vue 小版本后按一种写法即可。
- **官方宏**：`defineProps`、`defineEmits` 为编译期宏，**无需 import**；可选 **`defineExpose`** 仅在父组件通过模板 ref 调用子实例能力时使用，且放在 **`<script setup>` 末尾**。

### 3.3 异步

- 业务与请求层统一 **`async/await`**；新代码避免过长 `.then` 链（与同文件既有风格冲突时以文件为准）。

### 3.4 TypeScript

- SFC 内 TS 语言级约定遵循仓库 **`rules/typescript/coding-style.md`**（若有）。

### 3.5 可复用逻辑

- 与 UI 弱耦合、可跨组件复用的逻辑 → **`composables/`**（命名建议 `useXxx`）；与某一 `.vue` 强绑定的辅助函数/类型 → 放在组件旁 **同名小驼峰目录**（见 **`project-structure.md`**）。

---

## 4. `<style>`

- 组件局部样式使用 **`scoped`**（或项目约定 CSS Modules 等），避免全局污染。
- 若项目使用 **Tailwind** 等工具类：**优先类名**，无必要不写大块自定义 CSS；需主题变量或深度选择器时再在 `<style>` 中补充（见 **`coding-style.md`**）。

---

## 5. 命名与放置（与工程结构一致）

- **`.vue` 文件名**：**PascalCase**，且避免无意义的单词组件名；**页面**放在 `views/`，命名 **`*View.vue`**。
- **不要**为单个组件单独建 `index.ts` barrel；引用方直接 import `.vue`（或与项目既有约定一致）。
- 跨页面复用 → `components/common/`；某页专属子组件 → `components/<camelCase 模块名>/`（详见 **`project-structure.md`**）。

---

## 6. 自检清单（提交前可扫一眼）

- [ ] SFC 三块顺序与 **`patterns.md`** 一致。
- [ ] 模板事件名与 `handleXxx` 一致；无在子组件内直接改 props。
- [ ] `v-model` 有统一 `computed` + `emit` 出口（若适用）。
- [ ] 逻辑过长已拆 composable 或子组件；类型与 TS 规则未破功。
- [ ] 安全敏感点已对照 **`rules/vue/security.md`**。

---

**说明**：若本参考与项目书面配置冲突，以**项目侧**为准。
