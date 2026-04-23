# React 参考索引（`references/react/`）

本目录存放 **React 技术栈的参考说明**，供前端实现时按需查阅。索引分两类：**规范与基线**（插件 `rules/react/`）、**技术栈规范**（本目录 `references/react/`）。  
**硬性约束**以 [`rules/react/`](../../../../rules/react/) 与业务项目 **`AGENTS.md`** 为准；`references/` 与 `rules/` 冲突时，**以 `rules/` 与项目侧为准**。

---

## 规范与基线（`rules/react/`）

以下文件位于插件 **`rules/react/`**（相对本 README：`../../../../rules/react/`），为 **规则向基线**。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [coding-style.md](../../../../rules/react/coding-style.md) | **React 编码风格（团队基线）**：函数组件、JSX/TSX、Props 与类型、状态与副作用、性能、错误处理与样式等。 | 写/审组件与 JSX、对齐团队 React 写法、查 Effect/性能/Props 约定时。 |
| [patterns.md](../../../../rules/react/patterns.md) | **工程组织与惯用模式**：目录、命名、模块边界，以及组合、状态、数据获取、并发等设计模式；组件文件内细则以 **`coding-style.md`** 为准。 | 定目录结构、划模块边界、选数据获取/组合模式、新项目或重构分层时。 |
| [hooks.md](../../../../rules/react/hooks.md) | **AI 编码流程 hooks**（**不是** React `use*` API）：约定**编码前 / 编码后 / 完成某阶段后**的检查或动作；与 Git hooks 同名不同义。 | 配置或执行「改 React 相关代码前后」的质检、交付节点、与 AI 协作步骤时。 |
| [security.md](../../../../rules/react/security.md) | **React 与 Web 安全**：XSS、动态 URL、鉴权存储、密钥、SSR 注入、CSRF 等；**前端校验不替代服务端边界**。 | 渲染用户内容、外链、SSR、富文本或第三方脚本时。 |
| [testing.md](../../../../rules/react/testing.md) | **测试约定**：组件/Hook/交互、异步与快照、E2E 形状等；工具以 Vitest/Jest + RTL + Playwright/Cypress 等为示例，**以项目既有工具链为准**。 | 补单测/E2E、对齐 RTL 与异步测试策略时。 |

---

## 技术栈规范（`references/react/`）

以下文件位于 **`references/react/`**（与本 README同目录，`./`），为 **React 技术栈实现参考**；细则与上节 **`rules/react/`** 冲突时以上节与项目为准。

| 文件 | 描述 | 适合何时打开 |
|------|------|----------------|
| [react-hooks.md](./react-hooks.md) | **React `use*` Hooks 规范（长文）**：分层与组合、`useState`/`useEffect`/自定义 Hook、依赖数组、Context 与性能边界；Umi + Ant Design Pro（`useModel`/dva）等栈说明。与上表 **`rules/react/hooks.md`**（AI 流程）**不是同一主题**。跨栈 **Git / IDE 流程** 见 [`rules/common/hooks.md`](../../../../rules/common/hooks.md)。 | 写自定义 Hook、理 Effect 依赖与清理、并发 Hook、避免「上帝 Hook」时。 |
| [state-management.md](./state-management.md) | **状态管理选型**：局部 vs Context vs 全局 store vs 服务端状态；遗留 Redux/Dva/model 并存时的判断与避坑。 | 犹豫状态上提或下沉、是否复制接口进 store、多方案并存时。 |
| [forms-and-validation.md](./forms-and-validation.md) | **表单与校验**：受控、schema、错误提示、提交态、DTO 映射、URL/草稿回填；安全与测试可再对照 **`rules/react/security.md`**、**`rules/react/testing.md`**。 | 筛选/弹窗/向导表单、选校验方案、回填与异步提交时。 |
| [component-patterns.md](./component-patterns.md) | **组件模式**：粒度、共享层沉淀、API 设计、容器/展示、错误边界与 a11y 等推荐模式与适用场景。 | 拆不拆组件、是否抽公共层、组件库二次封装时。 |

---

**说明**：

- 若本索引与 `AGENTS.md` 或业务书面配置冲突，以**项目侧**为准。
- **老项目 / 存量项目**：若业务仓库**已有**独立的编码规范（成文文档或长期形成的团队惯例），实现时以**对齐同仓库既有代码与项目文档**为主，**无需**再逐项查阅本索引中的 `rules/react/`、`references/react/` 插件规范（除非 PRD、审查或项目流程明确要求对照）。
