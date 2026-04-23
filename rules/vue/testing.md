---
description: Vue 3 单测、组件测、Composables、Pinia/Vue Router 与 E2E 约定；通用 TDD/覆盖率见 rules/common/testing.md；TS 类型纪律见 rules/typescript/testing.md。
---

# Vue 测试约定

> 本文件继承 [../common/testing.md](../common/testing.md)，补充 **Vue 3** 应用在 **SFC、Composables、状态与路由、交互与 E2E** 方面的约定。  
> **`<script setup lang="ts">` 内测试代码的类型纪律**见 **`rules/typescript/testing.md`**；**`.vue` 书写风格**见 **`coding-style.md`**。

**适用**：以 **Vue 3 + 组合式 API**（`<script setup>`）为主的项目；**Vue 2 / Options API 存量**可沿用既有工具链，新增测试优先向本文件对齐。

**推荐工具（示例）**：**Vitest**（或 Jest）+ **@vue/test-utils** + **@testing-library/vue** + **@testing-library/user-event** + **MSW**；E2E 用 **Playwright** 或 **Cypress**。以项目 `package.json` 为准。

---

## 测试框架（示例）

| 类型 | 工具 | 用途 |
|------|------|------|
| 单元 / 纯逻辑 | Vitest / Jest | `utils/`、纯函数、无 DOM 的 composables |
| 组件 / SFC | `@vue/test-utils` + `@testing-library/vue` | 挂载 `.vue`、用户视角查询与交互 |
| 交互 | `@testing-library/user-event` | 点击、输入、键盘，优于手写 `fireEvent` 堆砌 |
| 网络 | **MSW** 或项目既有 mock | 与真实 `fetch`/HTTP 客户端链路一致 |
| E2E | Playwright / Cypress | 关键用户路径、多页面流程 |

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| **测试视角** | **优先**断言 **用户可见结果**（文案、角色、表单值、路由出口），**避免** 依赖组件 **未导出的内部 `ref`、私有方法名、实现细节 DOM 结构**。 |
| **查询顺序** | Testing Library 查询优先级：**`getByRole`** → **`getByLabelText`** / **`getByPlaceholderText`** → **`getByText`** → 其它；**`data-testid`** 仅在前者不可行时使用并注释理由。 |
| **交互** | 优先 **`userEvent.setup()`** 后的 API；避免大量直接操作 `wrapper.vm` 调用业务方法（除非测的是 **defineExpose** 契约且已文档化）。 |
| **异步** | 使用 **`findBy*`**、`waitFor`、**`flushPromises`**（Vue Test Utils）等；**禁止** 用裸 **`setTimeout`** 猜渲染完成时机。 |
| **生命周期与副作用** | 涉及 **`onMounted`** 请求、定时器、订阅的组件：**必须** `unmount` 或让用例结束于已清理状态；断言 **cleanup** 行为（如取消监听）时显式挂载/卸载。 |
| **Pinia / 全局插件** | 每个用例使用 **`createPinia()`** 或 **`setActivePinia`** 隔离 store；**禁止** 在并行跑测时共享同一全局 pinia 实例导致串扰。 |
| **路由** | 使用 **`createMemoryHistory`** + **`createRouter`**（或项目封装的 **router 测试实例**），**不要** 在单测里依赖真实浏览器地址栏。 |
| **快照** | 仅用于 **稳定、纯展示** 块；大型 SFC 或频繁改版面**避免**快照替代行为断言。 |

---

## 1. 文件命名与位置

- 常见模式：与被测文件 **同级** `Component.spec.ts` / `Component.test.ts`，或 **`__tests__`** 子目录；**以仓库既有习惯为准**，同一包内保持一致。
- **Composables**：`useXxx.ts` 对应 `useXxx.spec.ts`（或放在 `__tests__/composables/`）。

---

## 2. 挂载 SFC 基线

### 2.1 使用 `@testing-library/vue`

```ts
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import MyForm from "./MyForm.vue";

test("submits trimmed email", async () => {
    const user = userEvent.setup();
    render(MyForm, { props: { onSubmit: vi.fn() } });
    await user.type(screen.getByLabelText(/邮箱/i), "  a@b.com  ");
    await user.click(screen.getByRole("button", { name: /提交/i }));
    // assert onSubmit / 可见反馈
});
```

- **`render` 的 `props`**：对应子组件 **`defineProps`**；事件用 **`@event`** 在第二参数 **`{ attrs }`** 或包装组件中传入，与 **Vue 3** 文档一致。
- **全局组件 / 指令**：在 **`global.plugins`**、**`global.stubs`** 中注册最小替身，**避免** 为测一个小表单拉起整套应用入口。

### 2.2 与 `@vue/test-utils` 的配合

- 需要 **`wrapper.vm`**、**`shallowMount`**、**`stubs`** 精细控制时可用 test-utils；**默认**仍以 **Testing Library 查询 + user-event** 为主路径。
- **`flushPromises`**：在 **`nextTick`** 仍不足时刷新微任务队列（如若干 `Promise` 链）。

---

## 3. Composables 测试

| 方式 | 适用 |
|------|------|
| **无 DOM**：直接调用 composable | 在 **`beforeEach`** 里 **`setActivePinia(createPinia())`**（若用 store）、提供 **`ref`/`computed` 依赖** |
| **需 `inject` / 当前实例** | 使用 **`withSetup`** 小工具或 **薄包装 `defineComponent`** 在 `setup()` 中调用 composable 并 **`expose` 返回值** |
| **与组件强绑定** | 优先 **通过真实 SFC** 测用户路径，而不是只测 composable 内部分支 |

**禁止** 为测试单独在生产代码中 **`export`** 本不应公开的内部状态。

---

## 4. Pinia

- 使用 **`pinia`** 官方测试建议：**每个测试文件** `const pinia = createPinia()` 并 **`app.use(pinia)`** 或 **`setActivePinia(pinia)`**。
- **初始 state**：用 **`store.$patch`** 或 **`pinia.state.value = { ... }`**（按版本文档）设置，而不是改 store 源码暴露 `reset` 仅服务测试。
- **Action 内异步**：`await store.fetchX()` 后再断言；与 **MSW** 对齐契约。

---

## 5. Vue Router

- **`createRouter({ history: createMemoryHistory(), routes })`**；`render(Component, { global: { plugins: [router] } })`。
- **导航断言**：`await router.push(...)` 后 **`await router.isReady()`**；或对 **`RouterView`** 出口用 **role / heading** 断言。

---

## 6. `defineAsyncComponent` / Suspense

- 异步组件：使用 **`Suspense`** 包裹渲染，**`await findBy...`** 等待子组件解析；必要时配合 **MSW** 控制请求完成时机。
- **避免** 在测试中依赖真实网络延迟。

---

## 7. Teleport、Teleport to body

- **`document.body`** 内节点：使用 **`screen.getByRole`** 并设置 **`container: document.body`** 或在 TL **`baseElement`** 上查询；测完 **`unmount`** 后确认不残留孤儿节点（防泄漏）。

---

## 8. 网络 Mock

- **优先 MSW**：与 **`rules/react/testing.md`** 同一思路——拦截网络层，而非只 mock `axios` 实现。
- **与 `rules/common/api.md` 契约**一致：响应体形状变更时同时更新 **类型 / schema / handler**。

---

## 9. E2E（Playwright 示例）

```ts
import { test, expect } from "@playwright/test";

test("login page shows title", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /登录/i })).toBeVisible();
});
```

- **稳定性**：优先 **`expect(locator).toBeVisible()`** 等内置等待，避免固定 `sleep`。
- **Nuxt**：使用项目生成的 **`baseURL`** 与 **`goto`** 辅助函数。

---

## 10. 测试优先级与站点级质量（可选）

与 React 规则对齐，**大型站点**可额外考虑：

- **视觉回归**：关键断点截图（Playwright）；多主题分别覆盖。
- **a11y**：`eslint-plugin-vuejs-accessibility`、axe 或 E2E 注入扫描；键盘路径与 **`prefers-reduced-motion`**。
- **性能**：核心路由可抽样 Lighthouse；与 **`rules/common/performance.md`** 对齐。

---

## 11. Nuxt 3（若适用）

- **单元 / 组件**：`@nuxt/test-utils` 中的 **`mountSuspended`** 等 API 处理 **异步 setup / 路由**；以 [Nuxt 测试文档](https://nuxt.com/docs/getting-started/testing) 为准。
- **自动导入**：测试中仍**显式 `import`** 被测组件，避免依赖魔法解析导致 CI 与本地不一致。

---

## 12. 遗留与兼容

- **Vue 2 + Jest + @vue/test-utils v1**：不强制整体迁移；**新测例**在可行时采用 Vue 3 等价写法。
- **Options API 存量**：可继续 `mount` + `wrapper.setData` 等，但**新增**逻辑优先组合式 API + 本文件查询/交互约定。

---

## 13. AI 编写用例后自检

- [ ] 查询以 **Role / Label** 为主，`testid` 为最后手段  
- [ ] 异步用 **`findBy` / `waitFor` / `flushPromises`**，无任意 `setTimeout`  
- [ ] Pinia / Router **实例级隔离**  
- [ ] 涉及副作用的组件已 **`unmount`** 或等价清理  
- [ ] 项目 **`pnpm test` / `npm test`** 或 CI 同命令通过  
