---
description: Vuex 4 在 Vue 3 项目中的写法参考；存量项目维护向 Pinia 迁移时对照
---

# Vuex Store 写法规范（参考）

**定位**：**[Vuex 4](https://vuex.vuejs.org/)** 与 Vue 3 兼容，适用于 **存量项目**。**新项目优先 Pinia**（见 **[`store-pinia.md`](./store-pinia.md)**）。本文件约定模块拆分、mutation/action 边界与 TypeScript 要点。  
**权威**：与项目既有 Vuex 模块化方案、`AGENTS.md` 冲突时，**以项目侧为准**。

---

## 1. 创建与注册

- 使用 **`createStore`**（Vuex 4），在 **`main.ts`** **`app.use(store)`**。

```ts
import { createStore } from 'vuex'
import type { Store } from 'vuex'

// 按项目拆分 root state、modules
export const store = createStore({
    strict: import.meta.env.DEV,
    modules: {
        // user: userModule,
    },
})
```

- **开发环境 `strict: true`**：禁止在 mutation 外修改 state，便于发现问题；生产可按构建配置关闭（以团队为准）。

---

## 2. 核心原则（不变）

| 概念 | 规则 |
|------|------|
| **State** | 单一数据源；模块化时用 **`namespaced: true`** 避免 action/mutation 名冲突。 |
| **Getter** | 只读派生，无副作用；可接收其他 getter、根 state。 |
| **Mutation** | **必须同步**；唯一允许「直接改 state」的通道（严格模式下）。 |
| **Action** | **异步、副作用**（请求、多步提交）；通过 **`context.commit`** 调 mutation，或组合多个 dispatch。 |

---

## 3. 与接口层（Repository）

- **在 action 中** 调用 **`repositories/`**（见 **[`repositories.md`](./repositories.md)**），拿到数据后 **`commit`** 到 mutation；**不要在 mutation 里发 HTTP**。
- 错误处理：action 内 try/catch，**commit 错误状态** 或 **向上抛** 由视图层展示；与项目统一错误模型对齐。

---

## 4. 在组件中使用

### 4.1 组合式 API（推荐与 `<script setup>` 一致）

- 使用 **`useStore()`**（`vuex` 导出）获取 store；**mapState / mapGetters** 在组合式中不推荐硬套，可用 **computed** 包一层或拆 **getter**。
- **`store.state.moduleXxx`** 访问命名空间模块时注意路径与 **`namespaced`** 配置。

### 4.2 Options API（遗留）

- **`mapState` / `mapGetters` / `mapActions` / `mapMutations`** 可与 `computed`、`methods` 合并；命名空间模块传字符串数组或对象形式见 [Vuex 文档](https://vuex.vuejs.org/guide/modules.html#namespacing)。

---

## 5. 模块组织建议

- **按域拆分 module**：`user`、`order` 等；每个 module 自有 state/getters/mutations/actions。
- **避免单文件巨型 state**；可抽 **常量 mutation 类型名**（`export const MUTATION_TYPES`）减少拼写错误。
- **跨模块依赖**：优先 **在 action 里 dispatch 其他模块** 或通过 **根 action** 编排，避免模块间隐式耦合过深。

---

## 6. TypeScript 简述

- Vuex 4 对 TS 支持弱于 Pinia；常见做法为 **`Store` 根类型**、`MutationPayload`/`ActionPayload` 手动声明，或使用社区封装。**新模块若 TS 成本过高，评估迁移 Pinia**。

---

## 7. 与 Pinia 的选型（摘要）

| 场景 | 建议 |
|------|------|
| 新项目 | **Pinia** |
| 已有 Vuex 且稳定 | 维持 Vuex，**新域**若团队允许可 **Pinia 并存**（注意双注册与文档说明） |
| 大规模重构 | 分模块迁移，先 **只读 getter + action** 边界清晰者 |

---

## 8. 自检清单

- [ ] 无在 mutation 中写异步或 API 调用。
- [ ] 命名空间与 `commit`/`dispatch` 路径一致，无静默写错模块。
- [ ] 异步集中在 action；HTTP 细节在 repository。
- [ ] 新功能评估是否应用 Pinia 实现，避免继续扩大 Vuex 债务。

---

**说明**：若本参考与项目书面配置冲突，以**项目侧**为准。
