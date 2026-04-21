# React 参考索引（`references/react/`）

本目录存放 **React 技术栈的参考说明**，供前端实现时按需查阅：拆组件、选状态、写表单、补测试等。  
**硬性约束**以业务项目 `AGENTS.md` 为准；本目录内容与 `rules/` 冲突时，**以 `rules/` 与项目侧为准**。

---

## 全量文件说明

下表覆盖本目录下 **除本 README 外** 的全部 Markdown 参考文件，便于按主题检索。

### 基础规范（编码、工程与 Hook）

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [coding-style.md](./coding-style.md) | **React 编码风格（团队基线）**：本文件约定函数组件、JSX/TSX、Props 与类型、状态与副作用、性能、错误处理与样式等；**Hooks 调用与封装细则**见同目录 [`hooks.md`](./hooks.md)，**工程目录与模块边界**见同目录 [`patterns.md`](./patterns.md) 第一篇。 | 写/审组件与 JSX、对齐团队 React 写法、查 Effect/性能/Props 约定时。 |
| [patterns.md](./patterns.md) | **工程组织与惯用模式**：目录、命名、模块边界，以及组合、状态、数据获取、并发等**设计模式**；组件文件内的具体写法以同目录 [`coding-style.md`](./coding-style.md) 为准。 | 定目录结构、划模块边界、选数据获取/组合模式、新项目或重构分层时。 |
| [hooks.md](./hooks.md) | **Hooks 规范**：分层与组合、`useState`/`useEffect`/自定义 Hook、依赖数组、Context 与性能边界；Umi + Ant Design Pro（`useModel`/dva）等栈说明。本文件**仅**指 React 代码中的 Hooks；Git 钩子、IDE 流程等与「hooks」同名概念不在此列。 | 写自定义 Hook、理 Effect 依赖与清理、并发 Hook、避免「上帝 Hook」时。 |

### 质量、安全与测试

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [testing.md](./testing.md) | **测试约定**：组件/Hook/交互测试、异步与快照、视觉回归、a11y、E2E 形状与示例；工具以 Vitest/Jest + RTL + Playwright/Cypress 等为示例，**以项目既有工具链为准**。 | 补单测/E2E、对齐 RTL 写法、查异步与快照策略时。 |
| [security.md](./security.md) | **React 与 Web 安全**：XSS（富文本、`dangerouslySetInnerHTML`、动态 URL）、权限与鉴权存储、密钥、外链、`useId`、SSR 注入、CSRF 与 Ant Design 权限等；**前端校验不替代服务端边界**。 | 渲染用户内容、接外链/表单、SSR、接入富文本或第三方脚本时。 |

### 场景化参考

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [state-management.md](./state-management.md) | **状态管理选型**：局部 vs Context vs 全局 store vs 服务端状态；遗留 Redux/Dva/model 并存时的判断与避坑。 | 犹豫状态往上提还是下沉、是否复制接口进 store、多方案并存时。 |
| [forms-and-validation.md](./forms-and-validation.md) | **表单与校验**：受控、schema、错误提示、提交态、DTO 映射、URL/草稿回填；安全与测试相关可再对照同目录 [`security.md`](./security.md)、[`testing.md`](./testing.md)。 | 做筛选/弹窗/向导表单、选校验方案、处理回填与异步提交时。 |
| [component-patterns.md](./component-patterns.md) | **组件模式**：粒度、共享层沉淀、API 设计、容器/展示、错误边界与 a11y 交互等**推荐模式与适用场景**。 | 决定拆不拆组件、是否抽公共层、封装组件库二次封装时。 |

---

**说明**：若本索引与 `AGENTS.md` 或业务书面配置冲突，以**项目侧**为准。
