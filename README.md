# AI 数字员工（插件）

将团队在各技术栈上的编码规范、工作流与角色化智能体沉淀为 **AI 编码插件**，可在 Cursor、Claude Code、Codex 等环境中统一使用。项目定位、行为边界与完整目录地图见根目录 [AGENTS.md](AGENTS.md)。

本文说明 **本仓库内各目录的编写规则**、**主/子 agent 与技能的关系**，以及 **推荐端到端工作流**。业务项目在自身仓库中落地时，若 `AGENTS.md` / `CLAUDE.md` 另有约定，以 **项目侧配置** 为准。

---

## 目录与编写规则

### 1. `rules/` 目录

存放各技术栈 / 编程语言相关的**规范文件**，按栈分子目录（如 `common/`、`typescript/`、`vue/` 等）。

**每个技术栈目录**的标准骨架为 **5 个 Markdown 文件**，文件名须与下表 **完全一致**（注意为 `coding-style.md`，勿误写为 `codeing-style.md`）：

| 文件 | 职责 |
|------|------|
| `coding-style.md` | 编码风格、命名与格式约定 |
| `hooks.md` | 编码钩子（Hooks）及与自动化、IDE/CLI 衔接的约定 |
| `patterns.md` | 技术栈项目结构、架构模式与实践规范 |
| `security.md` | 编码安全策略与注意事项 |
| `testing.md` | 单元测试与质量相关约定 |

**补充约定：**

- **`rules/common/`**：除上述五类外，可包含横切文档（如本仓库中的 `ai-develop.md`、`harness.md`），用于通用原则与协作说明。
- **分层原则**：通用内容放在 `common/`，各语言/框架目录只写与本栈相关的**差异点**，避免重复堆砌。

### 2. `skills/` 目录

存放**全部技能**：每个技能独立目录，入口文件为 `skills/<kebab-case 目录名>/SKILL.md`。

- **编写与审阅**须遵循本仓库 **write-skill** 规范：固定一级章节骨架、YAML frontmatter 建议、代码类技能须含 TDD 小节等，详见 [.agents/skills/write-skill/SKILL.md](.agents/skills/write-skill/SKILL.md)。
- 主流程与启动相关技能示例：`skills/using-digital-employee/`、`skills/tcai/`、`skills/git-commit/` 等（以仓库内实际目录为准）。

### 3. `agents/` 目录

存放**子 agent（子智能体）**的角色定义，用于任务委派与上下文聚焦。

- 通常 **每个角色对应一份** `agents/<角色名>.md`（本仓库不强制按物理子文件夹分角色；新增角色时保持命名清晰即可）。
- 编写要求与 [AGENTS.md](AGENTS.md) 一致：须明确 **角色目标、输入/输出、与其他角色的交接点**；跨栈任务须声明应对齐的 `rules/<栈>/` 路径。

---

## 整体规定：主会话、子 agent 与技能

| 主体 | 可使用 `rules/` | 可执行 `skills/` | 委派子 agent |
|------|------------------|-------------------|--------------|
| **主会话（主 agent）** | 是 | 是 | 是 |
| **子 agent** | 是 | 是 | **否**（委派由主会话发起） |
| **技能（`SKILL.md` 流程）** | 通过正文引用规范 | 自身即流程说明 | **不得**在技能中再委派子 agent |

说明：子 agent 可阅读并遵循 `skills/` 中的步骤，但 **技能不得作为「再委派子 agent」的入口**；需要委派时由 **主会话** 发起。

---

## 推荐工作流（端到端）

下列步骤适用于在**业务仓库**中从需求到提交的闭环；产物路径以 **`docs/PRD/`** 为默认约定，若项目 `AGENTS.md` 指定了其他目录，以项目为准。

1. **用户提出需求**。
2. **主会话多轮对话**，澄清范围、验收标准、约束与非目标，完善需求细节。
3. **主会话委派产品子 agent**，输出 PRD，落盘至 **`docs/PRD/`**（建议按需求或迭代分子目录，便于追溯）。
4. **主会话验收 PRD**；通过后 **委派前端 / 后端子 agent**（按实际需要可仅一方或双方）按 PRD 实现。
5. **前端、后端子 agent 依次交付**实现产物；**交付说明与本次需求文档同目录存放**（例如 `docs/PRD/<本次需求>/frontend-log.md`、`backend-log.md`，与 `PRD.md` 并列；文件名可按项目统一约定）。
6. **主会话委派代码审查子 agent**，依据 PRD 与规范审查变更；若有结论，组织 **实现子 agent 修复** 直至满足约定。
7. **主会话先使用 `e2e-scenario-planner`** 仅根据 `PRD.md` 生成结构化 E2E 输入资产：`e2e-test-plan.md`、`e2e-spec.yaml`；随后 **委派 `e2e-tester`** 按 `skills/e2er/SKILL.md` 执行端到端测试、回写用例状态并 **输出测试报告**（建议与本次 PRD 目录或项目约定位置一致，便于联调与发布核对）。
8. **使用 git-commit 技能**（若已配置）完成规范提交：见 [skills/git-commit/SKILL.md](skills/git-commit/SKILL.md)。

更严格的主会话编排、与 `agents/` 产物对应关系及委派边界，见 `skills/using-digital-employee/SKILL.md`（若存在）。

---

## 其他目录

`commands/`、`hooks/`、插件清单（如 `.cursor-plugin/`、`.claude-plugin/`）等与 CLI/IDE 集成相关的内容，以 [AGENTS.md](AGENTS.md) 中的目录地图与说明为准。
