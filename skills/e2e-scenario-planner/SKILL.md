---
name: e2e-scenario-planner
description: >-
  在需要把 PRD、实现日志或验收标准收敛为结构化 E2E 输入时启用；产出 acceptance-criteria.md、
  e2e-scenario-matrix.md 和 e2e-spec.yaml，供 e2e-tester 与 e2er 稳定消费。
---

# 一、技能概述

本技能用于把 **自然语言需求** 转成 **可执行的 E2E 输入资产**。它不直接执行测试，而是为后续
`agents/e2e-tester.md` 与 `skills/e2er/SKILL.md` 生成统一的中间产物，减少不同 Agent 对 PRD 的自由发挥。

**核心原则：**

- **结构化优先**：关键路径、失败路径、平台特有路径必须落到固定文件，而不是只留在 PRD 段落里。
- **范围显式化**：只写本次需求明确要求的平台、场景和阻塞项，不擅自扩展平台全集。
- **单一事实来源**：`e2e-spec.yaml` 作为后续 E2E 设计、脚本补齐、执行和报告的统一输入。
- **项目规则优先**：业务仓库 `AGENTS.md`、PRD 目录约定和测试规则高于本技能。

---

# 二、用法

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. PRD 已经写完，但还没有结构化的 E2E 输入文件。
2. 需要把验收标准拆成主路径、失败路径和平台特有路径。
3. 主会话准备委派 `agents/e2e-tester.md`，希望先把输入定型。
4. 需求涉及多端平台，需要明确哪些端在范围内、哪些端不在范围内。
5. 项目希望让 `e2e-report.md` 能逐条对照需求验证。

## 何时不用

以下情况 **不应** 把本技能当作主要入口：

1. 当前任务只是直接执行现有 E2E 脚本，且项目已经存在完整的 `e2e-spec.yaml`。
2. 用户只是在讨论测试策略，不要求当前仓库落盘任何 E2E 资产。
3. 当前任务只涉及单元测试或集成测试，E2E 不是本次主要交付。

---

# 三、技能内容

## 1. 前置条件

开始前至少读取并确认以下内容：

1. 业务仓库根目录 `AGENTS.md` 或等价文档。
2. 当前需求目录中的 `PRD.md`。
3. 当前需求相关的实现日志、接口契约、代码审查报告（若存在）。
4. 以下规则：
   - `rules/common/e2e-testing.md`
   - `rules/common/e2e-platforms.md`
   - `rules/common/e2e-environment.md`

若项目已有同类资产，必须优先复用，不得并行创建第二套规格文件。

## 2. 标准输出

本技能产出以下三个文件，默认与 `PRD.md` 同目录：

1. `acceptance-criteria.md`
2. `e2e-scenario-matrix.md`
3. `e2e-spec.yaml`

若项目已有固定命名，以项目 `AGENTS.md` 为准，但字段含义不得丢失。

## 3. 文件职责

### 3.1 `acceptance-criteria.md`

用于把 PRD 中分散的验收点收敛为可检查条目。每条 AC 至少包含：

- `ID`
- `平台范围`
- `前置条件`
- `触发动作`
- `预期结果`
- `失败信号`
- `是否发布阻塞`

### 3.2 `e2e-scenario-matrix.md`

用于把 AC 映射为场景矩阵，至少覆盖：

- 主成功路径
- 关键失败路径
- 平台特有路径
- 本次不在范围内的平台

矩阵应显式区分 `Web`、`H5`、`iOS`、`Android`、`小程序`、`Electron`，不得把 `Web` 自动等同于 `H5`。

### 3.3 `e2e-spec.yaml`

这是后续 E2E Agent 的统一输入。最低字段如下：

- `feature`
- `requirement_path`
- `scope_platforms`
- `preconditions`
- `accounts`
- `fixtures`
- `happy_paths`
- `failure_paths`
- `platform_specific_paths`
- `out_of_scope`
- `release_blockers`
- `artifacts`

模板见 [e2e-spec-template.yaml](references/e2e-spec-template.yaml)。

## 4. 生成步骤

### 4.1 提取验收标准

从 `PRD.md` 中提取所有可验证条目，并补齐：

- 用户角色
- 入口
- 关键操作
- 成功结果
- 明确失败结果

若某条需求无法转成 AC，必须标记为 `待确认`，而不是自行猜测。

### 4.2 生成场景矩阵

按平台拆解每条 AC：

1. 主成功路径至少一条
2. 关键失败路径至少一条
3. 平台特有路径按需补充

同一场景如果跨多端表现不同，必须拆开写，不要用“同 Web”代替。

### 4.3 固化到 `e2e-spec.yaml`

将矩阵中的场景转为结构化字段：

- 每个场景写清 `id`、`title`、`platforms`、`preconditions`、`steps`、`assertions`
- 对失败路径写清 `expected_failure_signal`
- 对平台特有路径写清 `platform_reason`
- 对不纳入范围的平台写清 `reason`

### 4.4 与后续执行对齐

在交付说明中明确：

- 后续应由谁消费这些文件
- 哪些场景是发布阻塞项
- 哪些环境、账号或工具链仍需由项目侧准备

## 5. 输出约定

建议 `acceptance-criteria.md` 使用表格，`e2e-scenario-matrix.md` 使用矩阵表，`e2e-spec.yaml` 使用稳定字段顺序。

若任务属于数字员工流程，建议在回复中直接给出三份文件路径。

## 6. 与其他技能和 Agent 的衔接

- `agents/product-manager.md`：PRD 的需求来源
- `skills/e2er/SKILL.md`：E2E 执行技能
- `agents/e2e-tester.md`：脚本补齐、执行与报告输出
- `rules/common/e2e-testing.md`：覆盖规则
- `rules/common/e2e-environment.md`：环境协议

---

# 四、行为边界

1. **不虚构实现细节**：接口、选择器、测试账号、环境地址未知时，必须标记待确认。
2. **不越权执行测试**：本技能只负责生成输入资产，不替代 `e2e-tester` 执行回归。
3. **不把平台全集写成默认范围**：没有明确要求的平台只能写入 `out_of_scope` 或 `未要求`。
4. **本技能不涉及生产代码 TDD**：若后续要补脚本或模板，按相应实现技能执行。

---

# 五、快速检查清单

- [ ] 已读取 `PRD.md`、实现日志和相关契约
- [ ] 已读取 `rules/common/e2e-testing.md`、`rules/common/e2e-platforms.md`、`rules/common/e2e-environment.md`
- [ ] 已产出 `acceptance-criteria.md`
- [ ] 已产出 `e2e-scenario-matrix.md`
- [ ] 已产出 `e2e-spec.yaml`
- [ ] `e2e-spec.yaml` 中已明确本次指定平台和不在范围内的平台
- [ ] 每个纳入范围的平台已至少有主成功路径
- [ ] 关键风险已至少有一个失败路径或平台特有路径
- [ ] 未确认的信息已标记为待确认，而非自行补全
