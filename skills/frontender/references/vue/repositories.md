---
description: Vue 前端接口层（repositories）写法参考；REST 形状见 rules/common/api.md
---

# 接口层（Repositories）写法规范（参考）

**定位**：约定 **`src/repositories/`**（或团队等价目录）中 **HTTP / RPC 调用与 DTO 映射** 的写法，使 **`.vue` 与 store 不直接拼 URL、不散落原始请求细节**。目录职责见 **[`project-structure.md`](./project-structure.md)**。  
**权威**：与 **`rules/common/api.md`**（REST/响应包络等）或项目 OpenAPI 契约冲突时，**以项目契约与 `AGENTS.md` 为准**。

### 独立规则：存量项目以仓库既有风格为准

若当前项目**不是从零搭建的新项目**（已有接口封装、拦截器、repository 命名与目录习惯），新增或修改接口时 **应直接参考当前业务仓库内既有代码风格**：与同目录、同层级的历史文件保持 **相同的模块路径、导出形式、base 封装调用方式、错误与响应解包习惯**。本文件中的 **`baseAPI.ts` 文件名与目录** 仅为推荐示意；**若项目中已存在 `baseAPI.ts` 或功能等价的文件**（如 `request.ts`、`httpClient.ts`、`api/client.ts` 等），**一律以当前项目既有实现为准**，不在存量代码中另起一套并行封装。

---

## 1. 职责边界

| 层次 | 职责 | 不应做 |
|------|------|--------|
| **Repository** | 封装路径、方法、query/body、**原始响应 → DTO**、统一错误抛出形状 | 持有页面级 UI 状态、操作 DOM |
| **组件 / composable** | 调 repository、处理加载态/空态/校验展示 | 直接 `fetch` 拼业务 URL（除非团队明确允许） |
| **Store（Pinia/Vuex）** | 跨组件共享的会话态、派生状态；异步可 **调用 repository** 再写入 state | 在 action 内手写重复 URL 片段（宜下沉到 repository） |

---

## 2. 文件与命名

- **按业务域拆分文件**：如 `userRepository.ts`、`orderRepository.ts`；避免单文件巨型「万能 API」。
- **导出命名**：动词 + 资源语义，如 `fetchUserById`、`createOrder`、`updateProfile`；避免含糊的 `getData`。
- **类型**：请求/响应类型与后端契约对齐（生成代码或手写 `interface`/`type` 均可），**避免**在组件里用 `any` 承接接口体。

---

## 3. 实现约定

### 3.1 统一 `baseAPI.ts`（axios 与 REST 风格方法）

- **推荐形态**：在仓库中维护 **单一的 HTTP 入口文件**，常见文件名为 **`baseAPI.ts`**（也可能放在 `src/api/`、`src/utils/` 等路径，依项目而定）。该文件负责：
  - **创建 axios 实例**（`baseURL`、超时、`withCredentials` 等与部署/环境变量对齐）；
  - 配置 **请求/响应拦截器**（如注入 Token、统一 `Content-Type`、对业务 `code` 非成功时 reject、401 与刷新会话等与 UI 解耦的策略按项目约定）；
  - 对外暴露 **RESTful 风格的基础方法**，例如 **`get`**、**`post`**、**`del`**（或 `delete`）、**`update`**（内部映射为 **`PUT` 或 `PATCH`** 以与后端契约一致，命名以项目为准）。
- **与存量项目的关系**：若仓库 **已存在** `baseAPI.ts` 或 **职责相同的文件**，**不得**再复制一套平行 axios 实例；新代码 **只通过该文件（或项目规定的唯一出口）发请求**。
- **新项目且无现成封装时**：可按上款建立 `baseAPI.ts`，再让各 repository 仅依赖其导出方法；具体方法名、是否泛型包装响应体，与团队 **`rules/common/api.md`** 及类型约定对齐。

### 3.2 基于 `baseAPI` 封装具体接口

- **定义新接口时**：在 **`repositories/`**（或项目规定的 API 模块）中编写 **薄封装函数**，内部 **只调用 `baseAPI`（或项目等价模块）暴露的 `get` / `post` / `del` / `update` 等**，填入 **具体 path、query、body**，必要时做 **响应 → DTO** 映射或解包，再 **导出给外层**（组件、store、composable）使用。
- **禁止**：在业务 repository 内 **`import axios` 后直接使用默认实例** 绕过统一封装（除非项目明确约定例外路径）。

### 3.3 单一入口与复用

- **组件内不重复 new axios 客户端**；鉴权、错误码、重试等与 UI 解耦的逻辑集中在 **`baseAPI` 拦截器**（或项目既有同一位置）；必要时通过注入/事件与上层协调（按项目既有模式）。

### 3.4 函数形状

- 对外导出 **async 函数** 或返回 `Promise` 的薄封装；内部 **`await`**，避免过长 `.then` 链（与 Vue 侧 **`coding-style.md`** 异步风格一致）。
- **错误**：在 repository 层将 HTTP 错误 **归一成业务可判断的类型**（如抛出自定义 `ApiError` 或 Result），由调用方决定 Toast/表单错误文案；**不要**在 repository 内直接弹 UI（除非项目统一如此）。

### 3.5 参数与返回值

- **GET**：query 用明确对象或 `URLSearchParams`，避免手写未编码字符串。
- **POST/PATCH**：body 类型明确；**PATCH** 部分更新字段与后端约定一致。
- **返回值**：与 **`rules/common/api.md`** 的包络一致（如 `code`/`data`/`message`）；在 repository 内 **解包** 后只把 `data` 或领域对象返回给调用方，减少视图层重复解包。

### 3.6 分页与列表

- 分页参数、排序字段名与后端文档一致；返回类型包含 `list`、`total`（或项目约定字段），避免魔法字符串字段名散落多处。

---

## 4. 与组件、Store 的配合

- **组件**：`onMounted` / 事件里 `await xxxRepository.foo()`，配合本地 `loading`/`error` ref。
- **Pinia / Vuex**：在 **action** 中调用 repository，**mutation（Vuex）** 保持同步；异步副作用集中在 action（Vuex）或 action（Pinia）中。

---

## 5. 测试与 Mock

- Repository 文件是 **单测与契约测试** 的自然边界：对同一客户端 mock，覆盖错误分支与 DTO 映射。
- 本地/Storybook 可替换为 **内存实现** 或 Mock Service Worker，避免组件测试绑真实网络。

---

## 6. 自检清单

- [ ] 全站仅 **一条** axios（或项目约定客户端）出口：**`baseAPI.ts` 或既有等价文件**；无业务文件私自 `axios.create`（除非项目允许）。
- [ ] 新接口经 **repository** 调用 **`baseAPI` 暴露的 get/post/del/update**，路径与解包与存量风格一致。
- [ ] 无组件内手写完整 API 路径（除团队明确例外）。
- [ ] 每个域一个（或一组）repository 文件，导出语义化方法名。
- [ ] 错误与包络处理与 **`rules/common/api.md`** / 项目契约一致。
- [ ] 类型覆盖请求与响应核心字段，避免 `any` 贯穿。
- [ ] **存量项目**：新增代码与同目录历史文件的封装与命名习惯一致。

---

**说明**：若本参考与项目书面配置冲突，以**项目侧**为准。
