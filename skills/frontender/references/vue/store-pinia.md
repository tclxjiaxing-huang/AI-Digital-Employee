---
description: Pinia 状态管理写法参考；官方推荐替代 Vuex 用于新项目
---

# Pinia Store 写法规范（参考）

**定位**：[Pinia](https://pinia.vuejs.org/) 是 Vue 官方维护的状态库，**新项目优先于 Vuex**。本文件约定 **`src/stores/`**（或团队等价目录）内 **defineStore、组合式使用、与 repository 分层** 的参考写法。目录职责见 **[`project-structure.md`](./project-structure.md)**。  
**权威**：与 **`rules/vue/coding-style.md`**、项目状态划分原则冲突时，**以项目侧为准**。核心概念见 [Defining a Store](https://pinia.vuejs.org/core-concepts/)。

---

## 1. 安装与注册

- **`app.use(createPinia())`** 在 **`mount` 之前**；与 **`router`** 先后顺序按项目（一般先 pinia 或先 router 均可，**避免循环依赖** 即可）。

---

## 2. 定义 Store

### 2.1 命名与 ID

- **`defineStore` 第一个参数**：应用内 **唯一字符串 id**（如 `'user'`、`'cart'`）。
- **导出函数名**：约定 **`use` + PascalCase + `Store`**，如 `useUserStore`，与 Vue 生态 composable 命名一致。

### 2.2 两种写法（二选一，团队统一）

| 写法 | 适用 | 要点 |
|------|------|------|
| **Option Store** | 简单 CRUD、与 Vuex 思维接近 | `state: () => ({})`、`getters`、`actions` 中 `this` 指向 store |
| **Setup Store** | 需 `watch`、组合多个 composable、复杂派生 | 用 `ref`/`computed`/`function`；**return 的对象**即对外暴露的 state/getters/actions |

- **官方建议**：每个 store **单独文件**，利于代码分割与类型推断。
- **Setup Store 注意**：需把要作为 state 的 **`ref` 全部 return**；未 return 的「私有」变量会破坏 SSR/devtools 等（见 Pinia 文档警告）。**不要**把 `useRoute()` 返回的整条 route 对象当作 store state return。

---

## 3. 在组件中使用

- 在 **`setup`** / **`<script setup>`** 中调用 **`useXxxStore()`** 得到 store 实例。
- **禁止直接解构 store 的响应式 state/getter**（会失去响应式），与 `reactive` 对象同理。
- 需要解构 state/getter 时使用 **`storeToRefs(store)`**；**actions 可直接从 store 解构**（已为绑定好的方法）。

```ts
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const { name, isLoggedIn } = storeToRefs(userStore)
const { login, logout } = userStore
```

---

## 4. 异步与数据层

- **在 action 中** 调用 **`repositories/`**（见 **[`repositories.md`](./repositories.md)**），再更新 state；避免在组件里调完 API 再手动拼多处 `store.$patch`（除非极薄封装）。
- **服务端列表/详情** 是否与 Pinia 双写：按产品需求——若已有 **TanStack Query / SWR** 等「服务端状态」方案，避免把同一份接口数据 **重复** 存进 Pinia；Pinia 更适合 **会话 UI 状态、跨页客户端状态**。

---

## 5. 组合多个 Store

- 在 action 内 **`useOtherStore()`** 调用其它 store 为合法模式；注意 **避免初始化期循环依赖**（可提取第三模块或延迟读取）。

---

## 6. 持久化与插件

- **持久化**（localStorage 等）用官方或社区 **pinia-plugin-persistedstate** 等，**不要**在每个组件手写 `watch` 刷 localStorage（除非项目极简）。
- **TypeScript**：优先为 state 提供明确类型；`defineStore` 的泛型与返回值类型随项目 ts 版本与 Pinia 版本对齐。

---

## 7. 与 Vue Router

- 在 store 的 setup 函数内可使用 **`useRouter`/`useRoute`**（需在正确上下文）；**避免**把 `route` 整对象当作 store 的响应式 state 暴露，组件内直接用 **`useRoute()`** 更清晰。

---

## 8. 自检清单

- [ ] 每个 store 唯一 id；导出 `useXxxStore` 命名统一。
- [ ] 未对 store 做破坏响应式的解构；需要时用 **`storeToRefs`**。
- [ ] 异步与 HTTP 细节在 **repository**，store 负责聚合与状态迁移。
- [ ] 无循环依赖或未 return 的 ref 导致 devtools/SSR 异常（Setup Store）。

---

**说明**：若本参考与项目书面配置冲突，以**项目侧**为准。
