---
name: tcai
description: >-
  AI 数字员工启动边界：仅在用户显式使用 /tcai 指令时启用，判定当前项目是否已具备 init-project 产物；缺失则先执行 init-project。
  用户显式使用 /tcai 且需编码时：须先通过 Cursor Task 委派子 Agent 落盘 PRD/实现/审查，主会话禁止代写；端到端步骤与工具约定见 skills/using-digital-employee/SKILL.md。
---

# 技能概述

本技能为使用数字人启动器

- 只有用户显式使用 **`/tcai`** 指令时，才允许启动本技能；未显式 `/tcai` 时，不得因普通编码诉求或提到「数字员工」而自动进入。
- 启动前需要**判定「是否已具备使用 AI 数字员工的最低项目准入条件」**，并在缺失时 **引导先执行 `skills/init-project/SKILL.md`**。
- **主流程（澄清 → PRD → 契约 → 委派 → 审查 → 提交等）** 不在此重复，主会话须 **Read** `skills/using-digital-employee/SKILL.md` 并按其执行。
- 可选：在业务仓库维护 **技能索引说明文档**（路径见下文），便于按流程快速查阅「何时用哪个技能」。

---

# 用法

开始使用时宣告：AI数字员工启动～

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. 用户当前请求中显式使用 **`/tcai`**（包括 Cursor Command: `tcai`）。
2. `/tcai` 已触发后，主会话即将按 `using-digital-employee` 编排前，需确认 **当前仓库是否已初始化**。

### `/tcai` 强制约定（与体量无关）

当用户 **明确输入 `/tcai` 指令** 时，表示 **必须** 走 **标准数字员工主流程**，**不因** 需求大小、改动多少或看似「很简单」而降级为「直接改代码、跳过文档与审查」：

1. 主会话在完成本技能 **启动就绪判定**（及必要时 `init-project`）后，须 **Read 并遵循** `skills/using-digital-employee/SKILL.md`。
2. 对 **需要变更业务仓库**（编码类）的诉求：须按该技能 **主会话步骤 1～8**（或该项目 `AGENTS.md` 约定的等价链路）完整执行，**不得**因体量小省略澄清对齐、PRD、契约、审查、提交等环节。
3. 若用户 **另行** 在同一会话中对某一环节作出 **显式** 声明（例如项目规范允许的「跳过 PRD」），仍按 `using-digital-employee` 文首 **指令优先级** 处理；**未** 作此类声明时，默认 **不得** 因体量小而跳过主流程步骤。
4. **委派硬门槛（主会话禁止代写；须先 Task 委派）**  
   判定为 **需编码** 时，主会话 **不得** 在同一任务中 **自行创建或覆盖** 下列产物以代替子 Agent——须 **先通过 Cursor `Task` 工具** 委派对应子 Agent（`subagent_type` 与插件 `agents/*.md` 中 YAML `name` 一致，见 `skills/using-digital-employee/SKILL.md`「工具级实现」）：  
   - `docs/PRD/**/PRD.md`（仅由 **`product-manager`** 子 Agent 写入）；  
   - 业务源码、测试及与实现强相关的配置（仅由 **`frontend-engineer`** / **`backend-engineer`** 子 Agent 修改）；  
   - 与需求对应的 **`code-review-report.md`**（或项目统一命名的审查报告，仅由 **`code-reviewer`** 子 Agent 写入）。  
   若当前环境 **无法** 使用 `Task`：须 **声明阻塞**、给出 **用户手动委派或切换环境的等价步骤**，并 **停止** 用主会话写上述文件 **冒充** 已委派。
5. **主流程顺序（摘要；与 `using-digital-employee` 步骤 1～8 一致）**  
   澄清并对齐理解 → **`Task`：`product-manager`**（PRD 落盘）→ 如需契约则先由委派角色定稿 → **`Task`：`frontend-engineer` / `backend-engineer`**（实现）→ **`Task`：`code-reviewer`**（审查报告落盘）→ 主会话 **仅** 阅读产物、调度步骤 7 修复、`git-commit`。  
6. **流程违规（显式定义）**  
   以下视为 **未按数字员工主流程执行**（与 `using-digital-employee`「红灯思维」同等严重）：在同一任务中，主会话 **独立完成** PRD 落盘、业务实现、审查报告落盘 **且未经过** 对应 `Task` 委派，或 **虚构** 已委派。

## 何时不用

1. 当前请求 **未显式使用 `/tcai`** — 无论是纯问答、普通编码、改配置、修 bug，还是只提到「AI 数字员工」，均不做本技能启动判定。
2. **纯问答**、与是否接入数字员工无关 — 不必做启动判定。
3. 用户 **仅** 要求执行 `init-project`（如 `/init`）— 直接按 `init-project` 技能执行即可，无需再走本条的「未就绪分支」叙事。
4. 子 Agent 已受委派执行单一环节 — 见 `using-digital-employee` 文首 `<SUBAGENT-STOP>`。

---

# 技能内容

## 1. 启动就绪判定（init-project 产物）

以下视为 **`init-project` 已执行且产物齐备** 的默认标准（与 `skills/init-project/SKILL.md` 一致；若项目 `AGENTS.md` 改名了路径，以 **项目侧** 为准）：

| 检查项 | 默认路径 | 说明 |
|--------|----------|------|
| 项目级 Agent 说明 | 仓库根目录 `AGENTS.md` | 存在即可；内容可由团队后续补全 |
| 需求文档目录 | `docs/PRD/` | 目录存在即可 |
| 统一契约入口 | `docs/api-contract.md` | 文件存在即可 |
| 知识库目录 | `docs/wikis/` | 目录存在即可 |

**判定逻辑：**

- 上述 **全部满足** → 视为 **已就绪**，可进入 `using-digital-employee` 所描述的主流程（并遵守项目 `AGENTS.md`）。
- **任一缺失** → 视为 **未就绪**：主会话应 **先** 按 `init-project` 技能 **仅创建缺失项**（不覆盖已有文件），再进入主流程。

**补充说明：** 代码审查报告默认与对应需求的 `PRD.md` 放在同一子目录，例如 `docs/PRD/<需求目录>/code-review-report.md`；因此**不**把单独的根目录作为启动就绪前置条件。

## 2. 未就绪时的处理

1. 向用户简短说明：**使用 AI 数字员工前需具备项目文档骨架**（与 `init-project` 一致）。
2. **Read 并执行** `skills/init-project/SKILL.md`，完成缺失路径的创建。
3. 初始化完成后，再 **Read** `skills/using-digital-employee/SKILL.md` 继续编码类诉求。

## 3. 技能索引说明文档（建议维护）

为便于在 **当前项目** 内快速查阅「有哪些能力、在流程哪一步用」，建议在业务仓库 **可选** 维护一份索引，例如：

- **默认路径：** `docs/wikis/digital-employee-skills.md`（若项目将知识库放在其他目录，可在 `AGENTS.md` 中说明并改用该路径）。

**文档建议包含：**

1. 本仓库启用的插件技能列表（路径指向各 `skills/**/SKILL.md` 或项目内封装说明）。
2. **与 `using-digital-employee` 步骤的对应关系**（何时 Read、是否委派子 Agent），示例如下表 — **可复制到上述 md 中随项目迭代**：

| 各环境必须使用 | 在数字员工流程中的典型时机 |
|------------------|----------------------------|
| `skills/tcai/SKILL.md` | **启动前**：判定 init 产物是否齐备 |
| `skills/init-project/SKILL.md` | **准入**：尚无 `AGENTS.md` / `docs/` 骨架时 |
| `skills/using-digital-employee/SKILL.md` | **主流程**：需编码时全程编排依据 |
| `agents/product-manager.md` | 委派产品子agent产出 PRD  |
| `agents/frontend-engineer.md` | 委派前端子agent实现需求前端部分 |
| `agents/backend-engineer.md` | 委派后端子agent实现需求后端部分 |
| `agents/code-reviewer.md` | 委派代码审查子agent实现进行代码审查 |
| `agents/e2e-tester.md` | 委派e2e子agent实现进行端到端测试 |
| `skills/git-commit/SKILL.md` | 本地提交与提交说明规范 |

3. 项目特有约定（契约文件名、PRD 子目录命名等）可写在同文件或链到 `AGENTS.md`。

## 4. 与主流程的关系

| 文档 | 职责 |
|------|------|
| **本技能（tcai）** | 显式 `/tcai` 启动边界 + init 产物检查 + **`/tcai` 时强制完整主流程（不因体量省略）** + 技能索引文档建议 |
| **`using-digital-employee`** | 纯回答 vs 需编码、步骤 1～8、PRD/契约/审查/提交等 **完整主会话流程** |

用户已显式 **`/tcai`** 且诉求为 **需编码** 时，主流程以 **`using-digital-employee`** 为准，并受上文 **「`/tcai` 强制约定」** 约束（不因任务小跳过环节）。未显式 `/tcai` 时，不读取也不执行 `using-digital-employee` 主流程。

---

# 行为边界

1. **不重复 `using-digital-employee` 的步骤细则**：PRD、契约、步骤 Gate、审查、git 等以该技能为准；**本节「`/tcai` 强制约定」已写明的委派硬门槛与禁止主会话落盘规则不得弱化。**
2. **不替代 `init-project` 的具体创建规则**：缺失项如何创建、哪些不得覆盖，以 `init-project` 技能正文为准。
3. **项目显式说明优先**：`AGENTS.md` / `CLAUDE.md` 若规定了不同的文档路径或「已视为已初始化」的判定，以项目为准。
4. **诚实可验证**：不虚构已存在 `init-project` 产物；检查时应基于仓库实际路径（Read / 列表），无法访问仓库时向用户说明并列出需手动确认的路径。
5. **严禁**主会话以自身 `write` 代替委派完成：**PRD 落盘**、**业务代码与测试**、**代码审查报告落盘**、**e2e 测试** 等，必须通过 **`Task` 委派** 对应子 Agent；无 `Task` 时按上文 **委派硬门槛** 处理，不得代写冒充。

---

# 快速检查清单

- [ ] 已确认目标仓库根路径
- [ ] 当前请求已显式使用 **`/tcai`**；未使用时未启动本技能
- [ ] 已按上表检查 `AGENTS.md` 与 `docs/` 下约定项是否齐全（或以项目 `AGENTS.md` 为准）
- [ ] 未齐全则已执行或计划先执行 `init-project`，再进入 `using-digital-employee`
- [ ] 若用户显式 **`/tcai`** 且为编码类诉求：已按 **`/tcai` 强制约定** 走完整主流程；已用 **`Task`** 委派 `product-manager` / `frontend-engineer` / `backend-engineer` / `code-reviewer`（按需），**未**自写 `docs/PRD/**/PRD.md`、业务实现路径、`**/code-review-report.md` 冒充已委派
- [ ] 编码类诉求的主流程依据为 `using-digital-employee`，而非本文件
- [ ] （可选）已在 `docs/wikis/` 或项目约定位置维护技能索引说明，便于团队查阅
