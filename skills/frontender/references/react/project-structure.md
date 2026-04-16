---
description: React 技术栈项目层级规范（目录、命名、路径）；组件写法/Hooks/样式见同目录 coding-style.md
---

# React 技术栈项目层级规范

**适用**：本规则约束 **前端工程目录、命名、模块边界与路径引用**，不规定单文件内的具体写法。组件内 **Props 定义、Hooks 顺序、异步处理、样式方案** 等，见同目录 **`coding-style.md`**。

**路径**：本规则绑定到常见 **`src/` 源码树**（含子路径）。若前端根目录不叫 `src/`（如 `client/src/`），请修改实际引用以匹配项目结构。

**栈（示例）**：React 18 + Umi（或 CRA）；参考 Ant Design Pro 5.x 目录约定，与具体业务无关，以下以 **`src/`** 为前端源码根示意。

---

## 1. 目录、命名与模块边界

### 1.1 核心原则

1. **路由组件文件夹化**：路由级页面组件以 **PascalCase 文件夹**形式存放于 `src/pages/` 下第一层，入口为 `index.tsx`，样式为 `index.less`；**不建议**在路由组件内部再嵌套路由组件，以便从全局快速定位。
2. **组件大驼峰、文件夹大驼峰（路由层）**：路由组件目录使用 **PascalCase**（如 `Welcome/`、`UserList/`）；非路由的子组件目录使用 **camelCase**（如 `components/`）。
3. **pages 只放路由组件**：`src/pages` 仅存放与路由 `path` 对应的页面级组件；命名直接反映页面语义，**不加** `View`/`Page` 后缀。
4. **组件单一职责**：每个组件只负责一项功能；多职责时拆子组件或抽 **custom hooks**。
5. **页面子组件就近维护**：仅被单个页面依赖的区块组件，放在该路由组件目录下的 `components/` 子目录中；组织层级**不建议超过三层**。
6. **跨页面共享组件**：多个页面都需要的组件统一放到 `src/components/`；跨团队/跨项目的基础二次封装组件可置于 `src/components/widgets/`（或团队约定等价路径）。
7. **Group 分组**：复杂项目可在 `pages/` 下增加 Group 层（如 `User/`），Group 目录内再存放各路由子页面（`Login/`、`Register/`）及该 Group 下公用组件（`components/`）和工具函数。
8. **辅助文件跟随页面**：某页面专属的工具函数、类型可直接放在该路由目录下（如 `User/util.ts`），不做强制约束，以实际业务场景决定。
9. **引用路径**：跨模块引用优先使用项目别名（如 `@/`），与同仓库既有习惯一致。
10. **models 按域分文件**：`src/models/` 按业务域拆分，避免单文件巨型 state；Ant Design Pro 中对应 `useXxx.ts` 或 dva model 文件。

### 1.2 项目根目录结构

以下为基于 **Umi + Ant Design Pro** 的完整项目目录示意：

```
├── config                    # Umi 配置，包含路由、构建等配置
├── mock                      # 本地模拟数据
├── public
│   └── favicon.png           # Favicon
├── src
│   ├── assets                # 本地静态资源（图片、字体、SVG）
│   ├── components            # 业务通用组件（跨页面复用）
│   ├── e2e                   # 集成测试用例
│   ├── layouts               # 全局通用布局（BasicLayout、BlankLayout 等）
│   ├── models                # 全局 dva model / useModel 状态（按业务域拆分）
│   ├── pages                 # 业务页面入口和常用模板（路由组件）
│   ├── services              # 后台接口服务（HTTP 调用封装）
│   ├── utils                 # 工具库（纯函数、格式化、与环境无关的 helpers）
│   ├── locales               # 国际化资源
│   ├── global.less           # 全局样式
│   └── global.ts             # 全局 JS（初始化逻辑、全局副作用）
├── tests                     # 测试工具
├── README.md
└── package.json
```

### 1.3 页面代码结构推荐

`src/pages/` 下所有路由组件均以 **PascalCase 文件夹**形式组织，如下示意：

```
src
├── components                 # 跨页面共享的业务通用组件
└── pages
    ├── Welcome                # 路由组件目录（不再内嵌其他路由组件）
    │   ├── components         # 该页面专属子组件（复杂页面可自行深层组织，不超过三层）
    │   ├── Form.tsx           # 页面内拆分的区块组件
    │   ├── index.tsx          # 页面组件入口
    │   └── index.less         # 页面样式
    ├── Order                  # 路由组件目录
    │   ├── index.tsx
    │   └── index.less
    ├── User                   # Group 层示例：包含多个子页面
    │   ├── components         # Group 下公用的组件集合
    │   ├── Login              # Group 下的页面 Login（内含 index.tsx 等）
    │   ├── Register           # Group 下的页面 Register
    │   └── util.ts            # Group 下的共用工具方法（按业务场景自行组织）
    └── *                      # 其它页面组件
```

**约定说明：**

- 所有**路由组件**（会配置在路由配置中的组件）推荐以 **PascalCase** 命名，打平到 `pages/` 下第一级；复杂项目可增加 Group 层，在 Group 下放置各页面。
- **不建议**在路由组件内部再嵌套路由组件，这样能清晰区分路由组件与非路由组件，并方便全局定位。
- 推荐尽可能将路由组件**拆分为更细粒度的子组件**：多页面复用的组件放 `src/components/`，仅单页面依赖的区块组件就近维护在该路由目录下的 `components/` 子目录中。

| 目录/文件 | 职责摘要 |
|-----------|----------|
| `config/` | Umi 路由与构建配置；路由集中在此维护，与 `src/pages/` 目录结构对应。 |
| `mock/` | 本地模拟数据；开发阶段接口联调前使用，不进入生产构建。 |
| `src/layouts/` | 全局布局组件（BasicLayout / BlankLayout）；通过路由配置嵌套，不在页面中硬编码。 |
| `src/models/` | 全局/跨组件状态（dva model / useModel）；异步数据流经 `services/` 封装后再写入 model。 |
| `src/services/` | 接口层：请求方法、路径与类型定义；组件/页面不直接调用 `fetch` / `axios`。 |
| `src/utils/` | 无 UI、可单测的通用工具；与某一页强绑定的逻辑放对应页面目录旁。 |
| `src/components/` | 跨页面、跨模块复用的业务通用 UI 组件。 |
| `src/pages/` | 仅路由级页面组件（文件夹形式，入口为 `index.tsx`）。 |
| `src/locales/` | 国际化文案（i18n），按语言分文件，不含运行时业务逻辑。 |
| `src/global.less` | 全局样式覆盖与 CSS 变量定义。 |
| `src/global.ts` | 全局初始化逻辑（polyfill、监控 SDK 初始化等副作用）。 |
| `src/e2e/` | 集成/端到端测试用例，与业务源码隔离。 |

若团队已采用 **`store/`**（单数）、**`api/`** 等历史目录名，与上表 **`models/`**、**`services/`** 视为**等价职责**，以仓库既有结构为准，不必为对齐规范强行重命名。

### 1.4 路径引用约定

Umi 项目默认将 `src/` 配置为 `@` 别名，跨目录引用优先使用别名，避免多层 `../` 回溯。

| 场景 | 推荐写法 | 说明 |
|------|----------|------|
| 同目录文件 | `./Form.tsx` | 页面内拆出的区块组件 |
| 页面内子组件 | `./components/SearchBar` | 就近维护在路由目录下 |
| 跨页面共享组件 | `@/components/TableActions` | `src/components/` 内的业务通用组件 |
| 全局布局 | `@/layouts/BasicLayout` | 通过路由配置引用，页面中不直接 import |
| 接口服务 | `@/services/user` | 统一经 `services/` 层调用，禁止在组件内直接拼 URL |
| 全局状态 | `@/models/useUserModel` | dva model 或 useModel hook，按业务域按需引入 |
| 工具函数 | `@/utils/formatDate` | 无 UI 的纯函数；页面专属工具就近放在页面目录下 |
| 国际化 | `@/locales/zh-CN/menu` | 按语言、按模块分文件引用 |
| 静态资源 | `@/assets/images/logo.png` | 代码中引用的图片/字体/SVG，`public/` 下资源用绝对路径 |
| 类型引用 | `import type { UserDTO } from '@/types/user'` | 仅类型，使用 `import type`，不引入运行时依赖 |
| Context key | 从提供方模块 `export`，消费方 `import` 使用 | **禁止** magic string |

> Umi 中 `@` 别名已内置，无需额外配置；若使用 webpack 自定义别名（如 `@@` 指向 `.umi/`），以项目 `config/config.ts` 中的 `alias` 配置为准。

### 1.5 结构验收清单（落地新功能时可对照）

- [ ] 路由组件以 PascalCase 文件夹形式存放于 `pages/` 第一层，入口为 `index.tsx`。
- [ ] 路由组件内部不再嵌套其他路由组件（路由组件与非路由组件有明确边界）。
- [ ] 页面专属子组件放在该路由目录下的 `components/`，目录嵌套不超过三层。
- [ ] 跨页面共享组件统一放到 `src/components/`，不就近维护在某个页面目录中。
- [ ] `src/services/` 统一承接 HTTP 调用，页面/组件不直接调用 `fetch` / `axios`。
- [ ] `src/layouts/` 存放全局布局，通过路由配置嵌套，不在页面中硬编码布局。
- [ ] `src/models/` 按业务域分文件，无运行时副作用（无 import side-effects）。

---

**说明**：若本文件与项目 `AGENTS.md` 或业务方最新书面配置冲突，以**项目侧**为准。
