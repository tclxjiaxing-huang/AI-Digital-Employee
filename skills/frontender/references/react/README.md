# React 参考索引（`references/react/`）

本目录存放 **React 技术栈的参考说明**，供前端实现时按需查阅：拆组件、选状态、写表单、补测试等。  
**硬性约束**以插件仓库 [`rules/react/`](../../../../rules/react/) 与业务项目 `AGENTS.md` 为准；本目录内容与 `rules/` 冲突时，**以 `rules/` 与项目侧为准**。

---

## 规范与基线（与 `rules/react/` 对齐）

以下文件为 **规则向** 长文，结构与插件侧 `rules/react/*.md` 对应，便于在技能/会话中就近引用。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [coding-style.md](./coding-style.md) | 组件化拆解、函数组件与 JSX、Props/类型、状态与副作用、性能、错误处理、样式与 Ant Design Pro 等**编码风格基线**（含 React 18 与遗留兼容说明）。 | 写/改组件、拆页面、定 Props、处理样式与性能时。 |
| [hooks.md](./hooks.md) | **Hooks** 分层（原语/领域/页面）、调用顺序与依赖、`useModel`/Umi、Effect/Context/性能 Hook、自定义 Hook 设计、与 lint·review·单测的衔接。 | 抽自定义 Hook、理 Effect、全局状态接入、排查 hooks 依赖与清理时。 |
| [patterns.md](./patterns.md) | **两篇合一**：① 目录、命名、`pages`/`components`/`hooks`/`services` 等模块边界；② 组合模式、URL/服务端状态、数据获取、Context、并发与错误边界等**惯用模式**。 | 新建目录、划模块边界、选型组合/容器展示/查询缓存时。 |
| [security.md](./security.md) | React / 浏览器侧 **安全**：XSS、富文本、`useId`、CSP/头、表单 CSRF、令牌与存储、第三方脚本、ProTable 渲染与 **review 关注点**。 | 渲染用户内容、外链、存 token、接第三方、过安全/评审时。 |
| [testing.md](./testing.md) | **测试约定**：RTL 查询优先级、user-event、Hook 测法、快照与 E2E；并含视觉/a11y/跨浏览器、React 18 测试注意、Umi/Pro 测试形状、MSW 等补充。 | 补组件/Hook/页面测试、选 E2E 范围、对齐 React 18 测试链时。 |

---

## 场景参考（选型与模式，非替代 `rules/`）

以下文件为 **场景化参考**，帮助快速判断「状态放哪」「表单怎么做」「组件怎么拆」；实现细节仍以对应 `rules/react/*.md` 为准。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [state-management.md](./state-management.md) | **状态管理选型**：局部 vs Context vs 全局 store vs 服务端状态；遗留 Redux/Dva/model 并存时的判断与避坑。 | 犹豫状态往上提还是下沉、是否复制接口进 store、多方案并存时。 |
| [forms-and-validation.md](./forms-and-validation.md) | **表单与校验**：受控、schema、错误提示、提交态、DTO 映射、URL/草稿回填；并提示安全与测试的权威规则入口。 | 做筛选/弹窗/向导表单、选校验方案、处理回填与异步提交时。 |
| [component-patterns.md](./component-patterns.md) | **组件模式**：粒度、共享层沉淀、API 设计、容器/展示、错误边界与 a11y 交互等**推荐模式与适用场景**。 | 决定拆不拆组件、是否抽公共层、封装组件库二次封装时。 |

---

## 推荐阅读顺序（示例）

1. 定目录与分层 → [patterns.md](./patterns.md) 第一篇  
2. 写组件与 JSX → [coding-style.md](./coding-style.md)  
3. 逻辑与副作用 → [hooks.md](./hooks.md)  
4. 状态放哪 → [state-management.md](./state-management.md) + [patterns.md](./patterns.md) 第二篇  
5. 表单 → [forms-and-validation.md](./forms-and-validation.md)  
6. 安全与测试 → [security.md](./security.md)、[testing.md](./testing.md)  

---

**说明**：若本索引与 `rules/react/`、`AGENTS.md` 或业务书面配置冲突，以**项目侧**为准。
