---
description: 前端需求：多轮对话对齐细节后，直接委派前端子 Agent 实现（模式 A）。
---

## 工作流

1. **多轮对话完善需求细节**  
   主会话与用户反复对齐：目标与范围、页面/组件与交互、数据与接口假设、样式与可访问性约束、验收标准与非目标；列出待确认点并逐步收口，直到需求细节足以指导实现。

2. **委派前端子 Agent 实现**  
   在细节已对齐的前提下，**Read** 本插件仓库 `skills/frontender/SKILL.md`，再委派 **`agents/frontend-engineer.md`** 子 Agent，依据已确认需求完成前端实现与技能/人设中约定的交付物（如 changelog）。

## 说明

- 触发本命令即 **显式使用** `frontender` 技能：主会话须 **Read** `skills/frontender/SKILL.md` 并遵循其中约定（与下方步骤 2 一致）。
- 本命令为 **模式 A**，**不**走 `using-digital-employee` 的完整 PRD → 审查主流程；若项目 `AGENTS.md` 或用户显式要求走主流程，以项目/用户说明为准。
