---
name: using-digital-employee
description: >-
  仅在用户显式使用 /tcai 时启用；未出现 /tcai 不得套用本技能。
  进入后须严格执行步骤 1～8；需编码时 PRD/实现/审查须经 Task 委派子 Agent 落盘，主会话严禁代写。
---

<SUBAGENT-STOP>
若你当前是以**子 Agent** 身份被派发来执行具体任务，**不要**按本技能重走主会话全流程；直接完成委派职责即可。
</SUBAGENT-STOP>

## 两条硬性约束（不可违反）

1. **入口**：仅当当前用户请求 **可验证地显式使用 `/tcai`**（含 Cursor Command `tcai`）时，才允许 Read 并遵循本技能。未显式 `/tcai` 时 — 无论编码、修 bug、改配置或提到「数字员工」— **一律按普通协作处理**，不得启动 PRD / 委派 / 审查链路。
2. **进入后**：一旦适用本技能，**必须严格按下文工作流执行**（区分纯回答 / 需编码；需编码时走步骤 1～8），不得以体量小、已熟悉流程、想先探索代码等理由跳步、省略环节或改由主会话代写专职产出。用户可在 `/tcai` 场景内要求 **跳过某环节**（如不写 PRD），但 **仍须执行的环节** 其产出责任不变，且 **不得** 由主会话代替子 Agent 落盘。

## 指令优先级

1. **用户/项目显式说明**（当前消息、`AGENTS.md`、项目规范）
2. **本技能**（主流程与委派边界）
3. **模型默认习惯**

项目 `AGENTS.md` 若规定不同文档路径或流程，以 **项目侧** 为准并简要说明偏差。

---

# 技能概述

用户显式 **`/tcai`** 后，**主会话** 在「AI 数字员工」插件下完成从理解需求到（必要时）交付代码与文档的 **端到端流程**。

**核心原则：**

- **未显式 `/tcai` → 不用本技能。**
- **已显式 `/tcai` → 严格走本技能工作流。**
- **纯回答**（无需改业务仓库）：主会话直接作答，不强制 PRD / 子 Agent。
- **需要编码**：主会话 **只编排与澄清**（步骤 1～3、7～8）；**PRD、业务实现、审查报告** 须 **委派子 Agent** 经 **`Task`** 落盘，见 **「委派边界」**。

**进入本技能前先：**

1. 确认请求含 **`/tcai`**；否则立即停止本技能。
2. **Read** `skills/tcai/SKILL.md`（准入与 `init-project`）；再 **Read 本技能当前全文**（不得以记忆代替）。
3. 按需 **Read** 相关 `skills/**/SKILL.md` 与项目 `rules/` / `AGENTS.md`。
4. 区分纯回答 / 需编码；需编码时执行步骤 1～8。

**常见跳步借口（须纠正）：** 太小不必走流程、先逛仓库、先改一处再补、我记得技能内容、主会话一次做完 — 在 **`/tcai` + 需编码** 下均 **不成立**；须 **澄清 → 委派 PRD → 委派实现 → 委派审查 → 提交**。

---

# 用法

## 何时使用

1. 用户请求 **显式使用 `/tcai`**。
2. 已完成 `tcai` 准入后，需按数字员工规范判断纯回答 / 需编码并编排后续环节。

## 何时不用

1. 请求 **未** 显式包含 `/tcai`。
2. `/tcai` 已触发但为 **纯问答**（不改业务仓库）。
3. 当前为 **子 Agent** 执行单一环节 — 见 `<SUBAGENT-STOP>`。

**极小变更（不减责）：** `/tcai` 下即使用户说「只改一行」，只要改业务仓库，PRD / 实现 / 审查仍须 **委派** 对应子 Agent；允许极短 PRD 与审查报告，**禁止** 主会话代写落盘。

**用户跳过环节：** 服从用户（如「不要 PRD」），但 **仍须改仓库** 时，实现与审查仍须 **委派** `frontend-engineer` / `backend-engineer` / `code-reviewer`，主会话不得亲自编码或代写审查报告。

---

# 技能内容

## 1. 决策流程

```dot
digraph main_flow {
    rankdir=TB;
    "收到用户消息" [shape=ellipse];
    "是否显式 /tcai？" [shape=diamond];
    "是否需要修改代码？" [shape=diamond];
    "普通协作" [shape=box];
    "主会话直接回答" [shape=box];
    "步骤 1～8" [shape=box];

    "收到用户消息" -> "是否显式 /tcai？";
    "是否显式 /tcai？" -> "普通协作" [label="否"];
    "是否显式 /tcai？" -> "是否需要修改代码？" [label="是"];
    "是否需要修改代码？" -> "步骤 1～8" [label="是"];
    "是否需要修改代码？" -> "主会话直接回答" [label="否"];
}
```

| 类型 | 特征 | 主会话行为 |
| --- | --- | --- |
| **纯回答** | 无需改业务仓库；或仅通用咨询 | 直接回答 |
| **需要编码** | 须改源码、配置、脚本、测试、契约等 | 严格执行 **步骤 1～8**；专职产出 **委派子 Agent** |

边界模糊时：可先纯回答；用户确认改仓库后，切换 **需要编码** 流程。

## 2. 委派边界

**委派 = 主会话调用 `Task`**，并指定本插件 **`agents/`** 目录下已定义的子 Agent：`subagent_type` 须与对应 `agents/<角色>.md` 中 YAML **`name`** 一致（无 YAML 时与 **文件名去掉 `.md`** 一致，如 `agents/product-manager.md` → `product-manager`）。委派前可 **Read** 该文件以确认职责与产出要求。

| 环节 | 子 Agent 定义（`agents/`） | `Task` → `subagent_type` | 交付产物（路径见对应 agent） | 严禁主会话 |
| --- | --- | --- | --- | --- |
| PRD | `agents/product-manager.md` | `product-manager` | `PRD.md` | 撰写并落盘 `PRD.md` 全文 |
| 实现（前端，若委派） | `agents/frontend-engineer.md` | `frontend-engineer` | `frontend-log.md` | 改业务源码、测试、构建配置 |
| 实现（后端，若委派） | `agents/backend-engineer.md` | `backend-engineer` | `backend-log.md`（含代码/契约，见 agent） | 同上 |
| 审查 | `agents/code-reviewer.md` | `code-reviewer` | `code-review-report.md` | 撰写并落盘完整审查报告 |

**主会话可做：** briefing、提问、**发起 `Task`**、**阅读并分析子 Agent 交付产物**、步骤 7 调度修复、步骤 8 提交。

**产物通则：** 凡经 **`Task` 委派** 的子 Agent，均须在 `agents/<角色>.md` 约定的路径落盘 **对应交付文件**；**未委派则无该产物**。具体目录与命名以各子 Agent 正文为准，主会话在约定路径 **Read** 产物内容，核对是否满足本步 Gate、是否与 PRD/上游一致，**通过后再进入下一步**；不通过则补充 briefing 并重新委派或阻塞说明。

**步骤 4～6 完成判定：** 须已发起对应 **`Task`**，且该步 **交付产物** 已由子 Agent 落盘并经主会话 **审阅通过**；**未调用 `Task` 或缺少产物 = 未完成**。无法 `Task` 时须说明阻塞与手动等价步骤，**禁止** 代写后伪称已委派。

## 3. 主会话步骤（需要编码时）

**步骤 1～3、7～8**：主会话编排；**步骤 4～6 专职产出**：仅子 Agent 经 `Task` 完成，主会话 **不得** 越权代写。

### 3.1 问题是否过于简单？

- 信息不足以定范围/验收 → **向用户提问** 后继续。
- 否则 → 步骤 3.2。「看起来简单」**不是** 跳步理由。

### 3.2 对齐理解（须经用户确认）

输出理解与假设，**请用户确认**；不正确则修正后重复，直至一致 → 步骤 3.3。

### 3.3 边界与影响范围

分析功能边界、影响模块、接口与回归风险；仍有歧义 → 列出待确认项并回到本步；无 → 步骤 3.4。

### 3.4 委派 `product-manager` 输出 PRD

汇总 briefing，**必须 `Task` → `product-manager`**（定义见 `agents/product-manager.md`）。委派时传入 PRD 目标目录。

- **交付产物：** `PRD.md`（路径与目录规则见 `agents/product-manager.md`，通常为 `docs/PRD/<YYMMDD>/[<git邮箱>/]<NN>_需求简述/PRD.md`）。
- **主会话验收：** 子 Agent 完成后，在约定路径 **Read `PRD.md`**，确认范围、验收标准与接口描述可支撑后续实现；不满足则补充 briefing 并再次委派。
- **Gate Before：** 已 `Task` 派发，主会话未写 `PRD.md`。
- **Gate After：** `PRD.md` 已落盘且主会话 **审阅通过**。

### 3.5 契约与开发委派

按 PRD 判断 **是否委派** `frontend-engineer` / `backend-engineer`（定义见 `agents/frontend-engineer.md`、`agents/backend-engineer.md`）；**未委派的角色不产生对应产物**。

| 情形 | 行动 |
| --- | --- |
| 仅前端 | **委派** `frontend-engineer`，依 PRD 实现 |
| 仅后端 | **委派** `backend-engineer`，依 PRD 实现（含契约时见该 agent 与项目 `AGENTS.md`） |
| 前后端 | **先** 由 `backend-engineer` 定稿契约，**再并行委派** 前后端实现 |

契约路径以项目 `AGENTS.md` 为准；联调前契约与 PRD 须一致。主会话 **不得** 独自写完契约或实现。

**委派 `frontend-engineer` 时：**

- **交付产物：** `frontend-log.md`（路径见 `agents/frontend-engineer.md`，通常为与 `PRD.md` 同级目录）。
- **主会话验收：** **Read `frontend-log.md`** 及关键代码变更，确认与 PRD 一致、可进入审查；不满足则补充说明并再次委派。

**委派 `backend-engineer` 时：**

- **交付产物：** `backend-log.md`（路径见 `agents/backend-engineer.md`，通常为与 `PRD.md` 同级目录）；业务代码与契约（若适用）以该 agent 与项目约定为准。
- **主会话验收：** **Read `backend-log.md`** 及关键代码/契约变更，确认与 PRD 一致、可供联调或审查；不满足则补充说明并再次委派。

- **Gate Before：** 实现/契约仅经 `Task`；主会话可读不可写业务实现路径。
- **Gate After：** 已委派角色的 **`frontend-log.md` / `backend-log.md`**（及代码/契约）已落盘，且主会话 **审阅通过**。

### 3.6 委派 `code-reviewer`

实现环节验收通过后，**必须 `Task` → `code-reviewer`**（定义见 `agents/code-reviewer.md`）。

- **交付产物：** `code-review-report.md`（路径见 `agents/code-reviewer.md`，通常为与 `PRD.md` 同级目录）。
- **主会话验收：** **Read `code-review-report.md`**，提取须修复项与剩余风险，作为步骤 3.7 依据；可向用户摘要结论。
- **Gate Before：** 报告仅经 `code-reviewer` 的 `Task` 写入。
- **Gate After：** `code-review-report.md` 已落盘且主会话 **已阅读并把握审查结论**。

### 3.7 审查结论处理

依据步骤 3.6 的 **`code-review-report.md`**：

- **有问题** → **委派** 已参与实现的 `frontend-engineer` / `backend-engineer` 修复；修复后须更新对应 **`frontend-log.md` / `backend-log.md`**（见各 agent）。再 **委派** `code-reviewer` 复核，更新 **`code-review-report.md`**（含修复日志）；主会话再次 **Read** 报告确认闭环。
- **无问题** → 步骤 3.8。

### 3.8 本地提交

调用 **`git-commit` 技能**（若有）或自拟说明，在用户允许下 `git add` / `git commit`；不得虚构未执行的 git 命令。

## 4. 其他按需环节

- **E2E（仅当委派时）：** 先 `e2e-scenario-planner` 再 `e2e-tester`，产物路径见 `agents/e2e-tester.md` 与 `skills/e2er/SKILL.md`；主会话同样在约定路径审阅后再继续。
- **提交（步骤 3.8）：** 无子 Agent 交付文件；主会话执行 `git-commit` 或等价本地提交。
- **skills ↔ agents 完整映射：** 见 `skills/tcai/SKILL.md`。

---

# 行为边界

1. **不替代用户/项目最终决策**；本技能只约束协作顺序与落盘。
2. **委派优先**：PRD、实现、审查专职产出必须由子 Agent 完成。
3. **诚实可验证**：不虚构委派、路径或测试结果；无法委派时说明阻塞。
4. **安全与最小变更**：遵守 `AGENTS.md` 与 `rules/`。
5. **流程编排**：栈内 TDD、Lint 等由 `rules/` 与子 Agent 承担。

---

# 快速检查清单

- [ ] 请求已 **显式 `/tcai`**；未使用时未进入本技能
- [ ] 已进入后 **严格** 走工作流，未以「简单/先探索/先改一处」跳步
- [ ] 已区分纯回答 / 需编码
- [ ] 步骤 3.2、3.3 已与用户达成共识（或记录假设/待确认）
- [ ] 已委派的子 Agent 均落盘对应产物（`PRD.md` / `frontend-log.md` / `backend-log.md` / `code-review-report.md`），路径以各 `agents/*.md` 为准
- [ ] 主会话已 **Read 并审阅** 各步产物，Gate 通过后再进入下一步；未委派角色无对应产物要求
- [ ] 实现与审查修复已闭环，`code-review-report.md` 已反映最终结论
- [ ] （按需）E2E 产物齐备
- [ ] 已 `git-commit` 或等价本地提交
