---
description: Vue Router 4 用法参考；与 views 目录及权限约定对齐
---

# 路由写法规范（参考）

**定位**：**Vue Router 4** 与 Vue 3 搭配时的常见写法与工程约定；官方指南见 [Vue Router — Getting Started](https://router.vuejs.org/guide/)。  
**权威**：与项目路由表、权限方案、`AGENTS.md` 冲突时，**以项目侧为准**。页面与目录命名见 **[`project-structure.md`](./project-structure.md)**（`*View.vue`、`router/` 职责）。

---

## 1. 创建与挂载

- 使用 **`createRouter`** + 与部署方式匹配的 **history**：
  - 常规 SPA：**`createWebHistory()`**（需服务端配合 fallback 到 `index.html`）。
  - 无法改服务端配置时：**`createWebHashHistory()`**。
  - 测试/SSR 等：**`createMemoryHistory()`**。
- 在 **`main.ts`** 中 **`app.use(router)`** 且 **`use` 在 `mount` 之前**。

```ts
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})
```

---

## 2. 路由表组织

- **集中或分模块**：小型项目可 `routes` 数组单文件；按域拆分时用 **`import type { RouteRecordRaw }`** 合并多个数组，保持 **`name` 唯一**。
- **页面组件**：与 `views/` 对齐，命名 `*View.vue`；路由 **`path`** 可读、**`name`** 稳定（用于 `push({ name })` 与权限）。
- **懒加载**：页面级路由使用动态 import，利于代码分割，与 **`project-structure.md`** 一致。

```ts
{
    path: '/users/:id',
    name: 'UserDetail',
    component: () => import('@/views/UserDetailView.vue'),
    props: true, // 按需：将 params 映射为 props
}
```

- **`props`**：布尔或函数，将 **`params`/`query` 映射为组件 props**，减少视图内重复读 `route.params`。

---

## 3. 模板与导航

- 使用 **`RouterLink`** / **`RouterView`**（全局注册，也可显式 `import`）；链接优先 **`to="{ name: 'Xxx', params: {...} }"`** 而非硬编码字符串 path，减少改名成本。
- 在组合式 API 中使用 **`useRouter()`**、**`useRoute()`** 替代 Options 里的 `this.$router` / `this.$route`。

---

## 4. 编程式导航

- **`router.push`**：入栈；**`router.replace`**：替换当前历史；**`router.back`** 等按产品需求使用。
- **重复导航**：Vue Router 4 对「当前位置相同」的 push 会 reject（可统一在封装层吞掉或按官方推荐处理）；不要在业务里依赖未处理的 Promise rejection。

---

## 5. 导航守卫

- **全局**：`router.beforeEach` / `afterEach` 用于鉴权、标题、埋点等。
- **路由独享**：`beforeEnter` 写在路由记录上。
- **组件内**：`onBeforeRouteLeave` / `onBeforeRouteUpdate`（组合式）处理未保存提示、同页参数变化刷新等。
- **`next()` 风格**（旧 API）与 **「返回布尔或位置对象」** 的新写法不要混用；新代码以 **Vue Router 4 文档推荐**为准。

### 5.1 权限与 `meta`

- 在 **`meta`** 上声明 **`requiresAuth`**、角色、面包屑等；守卫里 **`to.meta`** 与登录态比对后 **`return { name: 'Login', query: { redirect: to.fullPath } }`** 等（具体以项目为准）。

---

## 6. 其他常用能力

- **嵌套路由**：`children` + 父级布局组件内放置 **`RouterView`**。
- **`scrollBehavior`**：控制返回列表时的滚动恢复（按需）。
- **路由懒加载失败**：可配合构建工具的 chunk 失败重试或全局提示（按项目运维策略）。

---

## 7. 自检清单

- [ ] `createWebHistory` 的 base 与 Vite **`base`** / 部署子路径一致。
- [ ] 页面级路由已 `import()` 懒加载；`name` 无重复。
- [ ] 鉴权逻辑在守卫中集中或可追踪，未在几十个组件里复制粘贴。
- [ ] 优先 `name` + `params`/`query` 导航，减少魔法字符串 path。

---

**说明**：若本参考与项目书面配置冲突，以**项目侧**为准。
