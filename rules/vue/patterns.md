---
description: Vue 单文件组件（.vue）的基本代码结构与块内顺序约定；细则见同目录 coding-style.md
globs: /**/*.{vue}
alwaysApply: false
---

# Vue 单文件组件基本结构

**适用**：**`.vue`** 单文件组件（SFC）的**结构编排**；缩进、命名、Props 约束等**编码细则**见同目录 **`coding-style.md`**。

---

## 1. SFC 自上而下三块顺序（固定）

单文件内 **三个顶层块** 自上而下依次为：

1. **`<template>`**
2. **`<script>`**（推荐 **`<script setup lang="ts">`**，与团队栈一致）
3. **`<style>`**（按需；无样式可省略本块）

**不要**把 `<style>` 插在 `<template>` 与 `<script>` 之间，也**不要**把 `<script>` 放在 `<template>` 之上。

---

## 2. `<script setup>` 内代码顺序（推荐）

自上而下建议按下表排列；标注「可选」的块在无对应内容时**整段省略**，**不要**留大块空占位。

| 顺序 | 内容 | 说明 |
|------|------|------|
| ① | **`import`** | 自第三方到本地、自通用到业务；路径与项目别名约定一致。 |
| ② | **当前组件的类型定义**（可选） | 仅本组件使用的 `interface` / `type` 等；若与 **`coding-style.md`** 中「类型仅写在 `defineProps` / `defineEmits` 泛参里」的写法冲突，**以该文件及项目既有风格为准**。 |
| ③ | **`defineProps` / 组件入参**（可选） | 无 props 则省略。 |
| ④ | **`defineEmits` / 对外事件**（可选） | 无自定义事件则省略。 |
| ⑤ | **生命周期相关**（可选） | 使用 `onBeforeMount`、`onMounted`、`onBeforeUpdate`、`onUpdated`、`onBeforeUnmount`、`onUnmounted` 等时，**按 Vue 文档中的调用顺序**自上而下排列；与 Keep-alive 相关的 `onActivated` / `onDeactivated` 放在同一段内、仍保持**先激活后停用**等可读顺序。 |
| ⑥ | **组件功能代码** | `ref` / `reactive` / `computed` / `watch` / `watchEffect`、业务方法与事件处理函数等；**按业务功能聚合**、同一功能内变量与方法相邻，见 **`coding-style.md`**「按功能聚合」—**不要**与生命周期顺序混排到无法辨认。 |
| ⑦ | **`defineExpose`**（可选） | 仅在父组件通过 **`ref`** 访问子实例能力时使用，且**放在 `<script setup>` 末尾**。 |

---

## 3. 与其它约定的关系

- **结构**（本文件）：块顺序 + `<script setup>` 内**大段**先后顺序。
- **风格与质量**（**`coding-style.md`**）：模板语义、事件命名、`props` 不可变、`v-model`、异步与 TypeScript 等。

若与项目 **`AGENTS.md`** 或业务仓库既有 `.vue` 风格冲突，**以项目侧为准**。
