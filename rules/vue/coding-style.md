---
description: 仅适用于 .vue 单文件组件的编码规范；按 template / script / style 分节；TypeScript 语言约定见 rules/typescript/coding-style.md；目录见同目录 vue-standards.md
globs: /**/*.{vue}
alwaysApply: false
---

# Vue 编码风格（团队基线）

**适用**：本规则**仅**用于 **`.vue` 单文件组件** 的编码与审查。通过 **globs** 绑定到 `**/*.vue`；复制到其它项目时，可按需调整 **`globs`** 路径范围。

**栈（示例）**：Vue 3 组合式 API + 实用类 CSS（如 Tailwind）。以下约束为 **AI 生成与修改代码时的默认行为**；若与文件内既有风格冲突，以**该文件/同目录既有写法**为准。

**与项目层级规范的关系**：组件放在哪一目录、`views`/`components`/`stores` 如何划分，见同目录 **`vue-standards.md`**。

**阅读方式**：全文按 **`<template>` → `<script>` → `<style>`** 三节组织；生成或审查单文件时，请三节一并满足。**`<script setup lang="ts">` 内的 TypeScript 约定**以 **`rules/typescript/coding-style.md`** 为准。

---

## 单文件组件（SFC）总览

- 单文件模板或逻辑过长：**必须**拆成子组件或 composables，而不是继续堆在同一文件。
- **可复用**组件放在团队约定的共享目录（见 **`vue-standards.md`**）；**仅某功能使用**的放在该功能目录下。
- **不要**为单个组件单独建 `index.ts` 做 barrel；使用方直接引用 `.vue`（或与项目一致的显式路径）。
- 全项目 **4 空格** 缩进（若仓库另有约定，以仓库为准）。
- `<script>`、`<style>`：**块内代码首行顶格**（不整体再缩进一层）。

---

## 1. `<template>`

### 1.1 语义化标签

布局与结构优先使用语义化标签：`header`、`main`、`nav`、`section`、`article`、`footer` 等；避免能用语义标签时仍全部使用无意义 `div`。

```vue
<template>
    <main class="layout">
        <section aria-labelledby="page-title">
            <h1 id="page-title">标题</h1>
        </section>
    </main>
</template>
```

### 1.2 缩进

根元素下**第一级子节点**从 **4 空格** 起缩进，子级逐级增加（与全项目缩进约定一致）。

```vue
<template>
    <div class="root">
        <p>第一级</p>
        <ul>
            <li>子级</li>
        </ul>
    </div>
</template>
```

### 1.3 事件绑定：处理函数统一 `handle` 前缀

使用 `@click`、`@submit` 等绑定时，脚本中的处理函数命名统一为 **`handle` + 语义**（如 `handleClick`、`handleSubmit`），模板中的绑定名与脚本**一致**。

```vue
<template>
    <form @submit.prevent="handleSubmit">
        <button type="button" @click="handleCancel">取消</button>
    </form>
</template>
```

（函数定义见下节「2. `<script>`」。）

---

## 2. `<script>`（`<script setup lang="ts">`）

### 2.1 推荐顺序与按功能聚合

**顺序**（`defineExpose` 仅在有父组件 `ref` 调用需求时使用，且放在最后）：

1. `import`
2. `defineProps` / `defineEmits`
3. **按业务功能模块**组织：同一功能相关的 `ref` / `reactive` / `computed` / `watch` / 方法等**写在一起**
4. `defineExpose`（若有）

**禁止**「顶部集中放变量、底部集中放方法」等与功能割裂的排列。

相对独立的功能模块在块首用 **`// === 功能简述 ===`** 标注；块内仍保持该功能的变量与函数聚合。

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ title: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

// === 登录功能 ===
const username = ref('')
function handleLogin() {
    // ...
}

// === 展示名 ===
const displayName = computed(() => props.title || username.value)
</script>
```

复杂分支、业务含义处写**简短**注释；避免废话注释与过长段落。

### 2.2 Props：禁止在子组件内直接改写

**禁止**在子组件内直接赋值或改写 `props`；需要回传父级时用 `emit`（与 `v-model` 见下条）。

```vue
<script setup lang="ts">
const props = defineProps<{ count: number }>()
const emit = defineEmits<{ (e: 'update:count', value: number): void }>()

function handleIncrement() {
    emit('update:count', props.count + 1)
}
</script>
```

### 2.3 `v-model` / `v-model:xxx`

子组件对外暴露 `v-model` 或 `v-model:schema` 时，**必须**使用 `computed({ get, set })`，在 `set` 中 `emit('update:xxx', value)`，**禁止**散落的多处 `emit` 或不经过同一出口。

```vue
<template>
    <Child v-model:schema="schemaModel" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ schema: SomeType }>()
const emit = defineEmits<{ (e: 'update:schema', value: SomeType): void }>()

const schemaModel = computed({
    get: () => props.schema,
    set: (value) => emit('update:schema', value),
})
</script>
```

### 2.4 异步

业务与请求层统一用 **`async/await`**。回调式第三方 API 在调用处包成 Promise 再 `await`（或与项目已有工具一致），原则是 **`await` 前已是 Promise**；新代码**避免**长 `.then` 链（除非与同文件既有风格一致）。

```ts
async function handleLoad() {
    const data = await fetchUser()
    // ...
}
```

### 2.5 TypeScript

`<script setup lang="ts">` 中的 **TypeScript 语言层面规范**（类型标注、`any` 与 `unknown`、泛型、与第三方类型对齐等）**一律遵循**同仓库 **`rules/typescript/coding-style.md`**；本文件不重复 TS 细则。

### 2.6 文档与协作

改动前端源码后，重大影响按 **`ai-develop`** 维护相关目录 `ai.dev.md`。

---

## 3. `<style>`

### 3.1 工具类与 Tailwind：优先类名、少写自定义 CSS

布局与间距优先 **工具类**（如 `flex`、`gap`、`p-4`）。**避免**无必要的内联 `style`。

**若项目已使用 Tailwind CSS**：优先用 **Tailwind 类名**完成布局、间距、排版与常见视觉；`<style>` 中手写 CSS **尽量少**，仅在工具类难以表达、需主题变量、深度选择器或与设计令牌绑定时再补充。

```vue
<template>
    <div class="flex flex-col gap-4 p-4 md:flex-row">内容</div>
</template>
```

需主题变量或工具类无法表达时，使用 `<style lang="scss" scoped>`（或项目约定方式）。

### 3.2 作用域

组件局部样式使用 **`scoped`**，避免全局污染。

```vue
<style scoped lang="scss">
.title {
    /* 仅当工具类无法覆盖时再写 */
}
</style>
```

### 3.3 视觉与交互

**视觉与交互气质**以**本产品**设计规范为准；本文件不重复产品色板与动效表。

---

**说明**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。
