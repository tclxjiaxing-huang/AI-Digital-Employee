---
description: Vue SFC 与脚本编码风格（Props、v-model、异步、模板、样式）；目录与模块边界见同目录 vue-standards.md
globs: /**/*.{vue,ts,tsx}
alwaysApply: false
---

# Vue 编码风格（团队基线）

**适用**：本规则通过 **globs** 绑定到 **`.vue` / `.ts` / `.tsx`** 等前端源码。复制到其它项目时，请修改 **`globs`** 以匹配实际路径。

**栈（示例）**：Vue 3 组合式 API + 实用类 CSS（如 Tailwind）。以下约束为 **AI 生成与修改代码时的默认行为**；若与文件内既有风格冲突，以**该文件/同目录既有写法**为准。

**与项目层级规范的关系**：组件放在哪一目录、`views`/`components`/`stores` 如何划分，见同目录 **`vue-standards.md`**。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| Props | **禁止**在子组件内直接赋值或改写 `props`；需回传父级时用 `emit`。 |
| v-model | 支持 `v-model` / `v-model:xxx` 时，**必须**用 `computed({ get, set })`，`set` 里 `emit('update:xxx', value)`，**禁止**散落的多个 `emit` 或不经过同一出口。 |
| 异步 | 新逻辑**优先** `async/await`；回调式 API **先**包成 Promise 再 `await`，**避免**在新代码里写长 `.then` 链（除非与同文件既有风格一致）。 |
| 样式 | **优先**原子/工具类（如 Tailwind）；**避免**无必要的内联 `style`。需主题变量或工具类无法表达时用 `<style lang="scss" scoped>`（或项目约定方式）。 |
| TypeScript | 使用 TS 时 **禁止** `any`；未知类型用 `unknown`、泛型或与第三方/契约类型对齐，并在使用前收窄。 |
| 文档 | 改动前端源码后，重大影响按 **`ai-develop`** 维护相关目录 `ai.dev.md`。 |

---

## 1. 组件化与单文件组件（SFC）

- 单文件模板或逻辑过长：**必须**拆成子组件或 composables，而不是继续堆在同一文件。
- **可复用**组件放在团队约定的共享目录（见 **`vue-standards.md`**）；**仅某功能使用**的放在该功能目录下。
- **不要**为单个组件单独建 `index.ts` 做 barrel；使用方直接引用 `.vue`（或与项目一致的显式路径）。
- 全项目 **4 空格** 缩进（若仓库另有约定，以仓库为准）。
- `<script>`、`<style>`：**块内代码首行顶格**（不整体再缩进一层）。
- `<template>`：根元素下**第一级子节点**从 **4 空格** 起缩进，子级逐级增加。
- `<script setup lang="ts">` 内**推荐顺序**（`defineExpose` 仅在有父组件 `ref` 调用需求时使用，且放在最后）：
    1. `import`
    2. `defineProps` / `defineEmits`
    3. 响应式数据、`computed`、`watch`、方法等业务逻辑
    4. `defineExpose`（若有）
- 同一段逻辑放在一起；**复杂分支、业务含义**写**简短**注释（避免废话注释与过长段落）。
- **TypeScript**：**禁止** `any`；与上表「硬约束」一致。

---

## 2. 双向绑定（v-model）

子组件需要对外 `v-model` 或 `v-model:schema` 时，固定模式：

```vue
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ schema: SomeType }>()
const emit = defineEmits<{ (e: 'update:schema', value: SomeType): void }>()

const schemaModel = computed({
    get: () => props.schema,
    set: (value) => emit('update:schema', value),
})
</script>

<template>
    <Child v-model:schema="schemaModel" />
</template>
```

---

## 3. 异步写法

- 业务与请求层统一用 `async/await`。
- 回调式第三方 API：在调用处用 `new Promise` 包一层再 `await`（或与项目已有工具函数一致），原则是 **`await` 前已是 Promise**。

---

## 4. 模板与标签

- 布局与结构优先使用语义化标签：`header`、`main`、`nav`、`section`、`article`、`footer` 等，避免能用语义标签时仍全部使用无意义 `div`。

---

## 5. 样式

- 布局与间距：优先 **工具类**（如 `flex`、`gap`、`p-4`）。
- 组件局部覆盖：`scoped` 样式，避免全局污染。
- **视觉与交互气质**：以**本产品**设计规范为准；本文件不重复产品色板与动效表。

---

**说明**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。
