---
description: 后端需求：多轮对话对齐细节后，先加载统一后端技能，再委派后端子 Agent 实现（模式 A）。
---

# /backender

## 工作流

1. **多轮对话完善需求细节**  
    主会话与用户反复对齐：目标与范围、影响模块、接口与数据边界、第三方集成、测试与验收标准；若涉及本地启动、联调、冒烟、E2E 或 QA 依赖，还要同时确认 Runtime 模式、依赖目标、健康检查、工作区可读性与风险边界；列出待确认点并逐步收口，直到需求细节足以指导实现。

2. **委派后端子 Agent 实现**  
    在细节已对齐的前提下，**Read** 本插件仓库 `skills/backender/SKILL.md`；若涉及本地启动、联调、冒烟、E2E 或 QA 依赖，再继续读取 `rules/backend/local-startup.md`；随后委派 **`agents/backend-engineer.md`** 子 Agent，依据已确认需求完成后端实现与技能/人设中约定的文档、代码、测试和验证输出。

## 说明

- 本命令为 **模式 A**，**不**走 `using-digital-employee` 的完整 PRD → 审查主流程；若项目 `AGENTS.md` 或用户显式要求走主流程，以项目/用户说明为准。
- 若目标仓库是存量项目，先按 `skills/backender/SKILL.md` 与 `rules/backend/compatibility.md` 识别项目模式，再决定走完整模板还是最小可用契约说明。
- 若任务涉及后端服务本地启动、联调或 E2E，交付中应包含 `runtime-manifest.yaml` 与 `docs/runtime/local-startup.md`（或项目现有等价文件），使其他 Agent 和 E2E 服务可直接消费。
- 若项目目录、关键配置文件或启动入口不可读，应先归类为环境阻塞或工作区权限问题，而不是继续假设启动方式。
