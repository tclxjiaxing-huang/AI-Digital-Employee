---
description: 前端需求：多轮对话对齐细节后，主会话直接按 frontender 技能实现（不委派子 Agent，模式 A）。
---

## 工作流

1. **多轮对话完善需求细节**  
   主会话与用户反复对齐：目标与范围、页面/组件与交互、数据与接口假设、样式与可访问性约束、验收标准与非目标；列出待确认点并逐步收口，直到需求细节足以指导实现。

2. **主会话直接实现（不委派子 Agent）**  
   在细节已对齐的前提下：
   - **Read** 本插件仓库 `skills/frontender/SKILL.md`，并 **严格按该技能** 的前置条件、技术栈匹配、`rules/` 引用、编码习惯、TDD 与分步流程执行。
   - **禁止** 使用 `Task` 或委派 `agents/frontend-engineer.md` 子 Agent；前端源码改动、验证与交付说明均由 **当前主会话** 完成。
   - 交付物路径与结构仍遵循 `agents/frontend-engineer.md` 中 **模式 A（独立调用）** 的 changelog 约定（技能第四节「交付说明」亦指向该约定）；可在实现前 **Read** 该 agent 文件以确认 changelog 目录规则，但 **不得** 将编码任务转交子 Agent。

## 说明

- 触发本命令即 **显式使用** `frontender` 技能：须 **Read** `skills/frontender/SKILL.md` 并遵循其中全部约定；与 `commands/frontender.md` 的差异仅为 **步骤 2 由主会话直接落笔**，不委派 `frontend-engineer`。
- 本命令为 **模式 A**，**不**走 `using-digital-employee` / `/tcai` 的完整 PRD → 审查主流程；若项目 `AGENTS.md` 或用户显式要求走主流程，以项目/用户说明为准。
- 涉及接口时须先读项目契约；规范优先级、最小改动、测试与 Lint 等以技能与 `rules/` 为准，不得因「快速路径」省略技能中的检查项。
