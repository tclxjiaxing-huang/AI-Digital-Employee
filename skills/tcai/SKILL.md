---
name: tcai
description: >-
  仅在用户显式使用 /tcai 时启用：按 init-project 快速检查清单校验业务仓库准入；未就绪则先 init-project，就绪后 Read 并遵循 using-digital-employee 主流程。
---

# 技能概述

本技能是 **`/tcai` 的启动器**：只做 **项目准入校验** 与 **主流程入口**，不重复 PRD、委派、审查等细则（一律见 `skills/using-digital-employee/SKILL.md`）。

- **入口**：仅当用户请求中可验证地出现 **`/tcai`**（含 Cursor Command `tcai`）时启用；未显式 `/tcai` 时不得因提到「数字员工」等自动进入。
- **就绪后**：**Read** `skills/using-digital-employee/SKILL.md`，按该技能区分纯回答 / 需编码并编排后续环节。

---

# 用法

开始使用时可简短宣告：**AI 数字员工启动～**

## 何时使用

1. 用户当前请求 **显式使用 `/tcai`**。
2. 主会话即将进入数字员工主流程前，需确认 **目标业务仓库** 是否已完成 `init-project` 约定产物。

## 何时不用

1. 请求 **未** 显式包含 `/tcai` — 按普通协作处理。
2. 用户 **仅** 要求执行 `init-project`（如 `/init`）— 直接 **Read** `skills/init-project/SKILL.md`，无需再走本技能叙事。
3. 当前会话为 **子 Agent** 执行单一环节 — 见 `using-digital-employee` 文首 `<SUBAGENT-STOP>`。

---

# 技能内容

## 执行顺序（固定）

```dot
digraph tcai {
  rankdir=TB;
  "/tcai 已触发" [shape=ellipse];
  "Read init-project 快速检查清单" [shape=box];
  "初始化执行项是否齐备？" [shape=diamond];
  "Read 并执行 init-project" [shape=box];
  "Read using-digital-employee" [shape=box];
  "按用户需求继续" [shape=ellipse];

  "/tcai 已触发" -> "Read init-project 快速检查清单";
  "Read init-project 快速检查清单" -> "初始化执行项是否齐备？";
  "初始化执行项是否齐备？" -> "Read 并执行 init-project" [label="否"];
  "Read 并执行 init-project" -> "Read using-digital-employee";
  "初始化执行项是否齐备？" -> "Read using-digital-employee" [label="是"];
  "Read using-digital-employee" -> "按用户需求继续";
}
```

### 1. 准入校验

1. 确认 **目标仓库根路径**（用户当前关联的业务项目，非仅插件仓库时需明确）。
2. **Read** `skills/init-project/SKILL.md` 第五节 **「快速检查清单」** 中 **「初始化执行」** 全部勾选项。
3. 对清单中的路径与文件做 **实际存在性检查**（Read / 列表）；若项目 `AGENTS.md` 已约定等价路径，以 **项目侧** 为准并在检查时替换对应项。
4. **全部满足** → 进入步骤 2。  
   **任一缺失** → **Read 并执行** `skills/init-project/SKILL.md`（仅创建缺失项、不覆盖已有文件），完成后进入步骤 2。

### 2. 进入主流程

**Read** `skills/using-digital-employee/SKILL.md`（每次须读当前版本），再按用户需求推进：

- **纯回答**（无需改业务仓库）：主会话直接作答，不强制 PRD / 子 Agent。
- **需要编码**：按 `using-digital-employee` 步骤 1～8 编排；PRD、实现、审查等专职产出 **须委派子 Agent**，主会话不得代写落盘。

### 3. 关键 skills 与 agents 映射

**用法约定：**

- **技能（skills）**：主会话或子 Agent 通过 **Read** `skills/<name>/SKILL.md` 获取步骤与规范；不代替 `Task` 委派。
- **子 Agent（agents）**：主会话对须 **落盘/改业务代码** 的环节，调用 **`Task`**，`subagent_type` 与下表一致（与 `agents/*.md` 中 YAML `name` 相同；无 YAML 时取 **文件名去掉 `.md`**，如 `code-reviewer`）。
- **角色技能**：实现类子 Agent 落盘前 **还应 Read** 对应栈技能（如 `frontender` / `backender`），见各 `agents/*.md` 前置步骤。

| 主流程环节（`using-digital-employee`） | 应 Read 的技能 | 委派子 Agent（`Task` → `subagent_type`） | 典型产物 |
|----------------------------------------|----------------|------------------------------------------|----------|
| **`/tcai` 启动 / 准入** | `tcai`（本技能）、`init-project` | — | `AGENTS.md`、`docs/` 骨架 |
| **主流程编排** | `using-digital-employee` | — | — |
| **步骤 1～3 澄清对齐** | `using-digital-employee` | — | 主会话 briefing / 用户确认 |
| **步骤 4 PRD** | —（写作规范见 `agents/product-manager.md`） | **`product-manager`** | `docs/PRD/.../PRD.md` |
| **步骤 5 契约**（前后端或需共享 API 时） | `api-contract`（`name: write-api-contract`） | 默认 **`backend-engineer`**（或项目 `AGENTS.md` 约定角色） | `docs/api-contract.md` + `docs/api-contract/`（或项目等价路径） |
| **步骤 5 前端实现** | `frontender` | **`frontend-engineer`** | 前端源码与测试、`frontend-log.md`（PRD 同目录）或 `docs/changelog/` |
| **步骤 5 后端实现** | `backender` | **`backend-engineer`** | 后端源码与测试、`backend-log.md`（PRD 同目录）或 `docs/changelog/` |
| **步骤 6 代码审查** | —（规范见 `agents/code-reviewer.md`） | **`code-reviewer`** | `docs/PRD/.../code-review-report.md` |
| **步骤 7 审查修复** | 按栈 `frontender` / `backender` | **`frontend-engineer`** / **`backend-engineer`** | 修复后的代码与测试；审查报告由 **`code-reviewer`** 更新 |
| **E2E（按需）** | 先 **`e2e-scenario-planner`**，再 **`e2er`** | **`e2e-tester`**（规划产物齐备后） | `e2e-test-plan.md`、`e2e-spec.yaml` → `e2e-report.md`、`e2e-result.json` |
| **步骤 8 本地提交** | `git-commit` | 主会话执行 `git`（无对应 agent） | Git 提交记录 |

**说明：** 上表为 `/tcai` 主路径常用映射；细则、Gate 与红灯思维仍以 `using-digital-employee` 为准。业务仓库可在 `docs/wikis/` 维护项目特有路径或额外技能索引。

---

# 行为边界

1. **不展开主流程细节**：澄清、PRD、契约、委派、`Task`、审查、提交等以 `using-digital-employee` 为准。
2. **不替代 init-project 细则**：如何创建目录与 `AGENTS.md`、哪些不得覆盖，以 `init-project` 正文为准。
3. **项目显式说明优先**：`AGENTS.md` / `CLAUDE.md` 若规定不同文档路径或「已视为已初始化」，以项目为准。
4. **诚实可验证**：不虚构已存在的 init 产物；无法访问仓库时说明限制并列出需用户确认的路径。

---

# 快速检查清单

- [ ] 已确认目标业务仓库根路径
- [ ] 当前请求已显式使用 **`/tcai`**
- [ ] 已按 `init-project` 第五节 **「初始化执行」** 完成存在性校验
- [ ] 未齐备时已执行或完成 `init-project`，再进入 `using-digital-employee`
- [ ] 已 **Read** 当前版 `skills/using-digital-employee/SKILL.md`
- [ ] （需编码时）已知晓本节 **skills ↔ agents** 映射，并按环节 **Read 技能 / `Task` 委派**，未由主会话代写 PRD、实现或审查报告
