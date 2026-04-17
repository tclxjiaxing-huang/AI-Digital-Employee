---
description: 后端需求：多轮对话对齐细节后，先加载统一后端技能，再委派后端子 Agent 实现（模式 A）。
---

# /backender

## 工作流

1. **多轮对话完善需求细节**  
    主会话与用户反复对齐：目标与范围、影响模块、接口与数据边界、第三方集成、测试与验收标准；列出待确认点并逐步收口，直到需求细节足以指导实现。

2. **委派后端子 Agent 实现**  
    在细节已对齐的前提下，**Read** 本插件仓库 `skills/backender/SKILL.md`，再委派 **`agents/backend-engineer.md`** 子 Agent，依据已确认需求完成后端实现与技能/人设中约定的文档、代码、测试和验证输出。

## 说明

- 本命令为 **模式 A**，**不**走 `using-digital-employee` 的完整 PRD → 审查主流程；若项目 `AGENTS.md` 或用户显式要求走主流程，以项目/用户说明为准。
- 若目标仓库是存量项目，先按 `skills/backender/SKILL.md` 与 `rules/backend/compatibility.md` 识别项目模式，再决定走完整模板还是最小可用契约说明。
