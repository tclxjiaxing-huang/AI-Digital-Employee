---
name: e2e-scenario-planner
description: >-
  在需要把 PRD 收敛为结构化 E2E 输入时启用；产出 e2e-test-plan.md 和
  e2e-spec.yaml，供 e2e-tester 与 e2er 稳定消费。
---

# 一、技能概述

本技能用于把 **PRD** 转成 **可执行的 E2E 输入资产**。它不直接执行测试，而是为后续
`agents/e2e-tester.md` 与 `skills/e2er/SKILL.md` 生成统一的中间产物，减少不同 Agent 对 PRD 的自由发挥。

**核心原则：**

- **结构化优先**：关键路径、失败路径、平台特有路径必须落到固定文件，而不是只留在 PRD 段落里。
- **PRD 唯一来源**：`e2e-test-plan.md` 与 `e2e-spec.yaml` 只能从 PRD 生成；不得参考实现日志、changelog、接口契约、代码审查报告或源码来补业务规则。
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
3. `references/e2e-test-plan.template.md`，作为 `e2e-test-plan.md` 的模板。
4. 以下规则：
   - `rules/common/e2e-testing.md`
   - `rules/common/e2e-platforms.md`
   - `rules/common/e2e-environment.md`

若项目已有同类资产，必须优先复用，不得并行创建第二套规格文件。

## 2. 标准输出

本技能产出以下两个文件，默认与 `PRD.md` 同目录：

1. `e2e-test-plan.md`
2. `e2e-spec.yaml`

若项目已有固定命名，以项目 `AGENTS.md` 为准，但字段含义不得丢失。

## 3. 文件职责

### 3.1 `e2e-test-plan.md`

面向人读、评审和执行追踪。它合并原验收标准、场景矩阵和测试用例清单，格式优先参考 `references/e2e-test-plan.template.md`，至少包含以下三部分。

#### 3.1.1 验收标准

用于把 PRD 中分散的验收点收敛为可检查条目。每条 AC 至少包含：

- `ID`
- `平台范围`
- `前置条件`
- `触发动作`
- `预期结果`
- `失败信号`
- `是否发布阻塞`

#### 3.1.2 场景矩阵

用于把 AC 映射为场景矩阵，至少覆盖：

- 主成功路径
- 关键失败路径
- 平台特有路径
- 本次不在范围内的平台

矩阵应显式区分 `Web`、`H5`、`iOS`、`Android`、`小程序`、`Electron`，不得把 `Web` 自动等同于 `H5`。

#### 3.1.3 测试用例与执行状态

用于在执行 E2E 前固化完整测试用例清单，并在执行后回写状态。至少包含：

- 一级标题：`# <功能名称> E2E 测试计划`
- 按业务模块组织的二级标题，例如主流程、权限与边界、回归测试项
- 用例表字段：`用例ID`、`关联 AC`、`关联场景`、`测试点`、`前置条件`、`测试步骤`、`预期结果`、`优先级`、`自动化`、`执行状态`、`执行时间`、`失败原因/备注`、`Artifacts`
- 末尾包含 `测试用例汇总`，统计模块用例数、P0 用例数、P1 用例数、自动化用例数、人工用例数和各执行状态数量

用例来源只能是 `PRD.md` 的验收标准、范围、角色、前置条件和非目标。PRD 未明确的信息必须写入「待确认事项」，不得从实现日志或代码中补齐。

### 3.2 `e2e-spec.yaml`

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
- `test_plan_path`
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

### 4.2 生成 `e2e-test-plan.md`

先根据 PRD 生成验收标准：

1. 提取 PRD 明确写出的验收点。
2. 每条验收点分配稳定 AC ID。
3. 写清平台范围、前置条件、触发动作、预期结果、失败信号和是否发布阻塞。
4. PRD 未明确但执行 E2E 必需的信息，写入「待确认事项」，不得自行猜测。

再生成场景矩阵：

1. 将 AC 映射为主成功路径、关键失败路径、权限与边界路径、平台特有路径。
2. 显式区分纳入范围的平台和本次不测的平台。
3. 场景矩阵必须能追溯到测试用例 ID；若某条用例不进入自动化执行，应写清原因。

最后生成测试用例与执行状态表：

1. 覆盖 PRD 明确写出的主成功路径、关键失败路径、权限与边界、与本次改动相关的回归项。
2. 用例 ID 采用稳定前缀，例如 `<FEATURE>-MAIN-001`、`<FEATURE>-EDGE-001`、`<FEATURE>-REG-001`。
3. P0 用例覆盖 PRD 明确的发布阻塞路径；P1 用例覆盖 PRD 明确的增强、边界与非阻塞回归。
4. 对 PRD 未明确但执行 E2E 必需的信息，写入「待确认事项」或将用例标记为 `阻塞` / `未执行`，不得自行猜测。

### 4.3 固化到 `e2e-spec.yaml`

将矩阵中的场景转为结构化字段：

- 每个场景写清 `id`、`title`、`platforms`、`preconditions`、`steps`、`assertions`
- 每个场景尽量引用 `case_ids`，对应 `e2e-test-plan.md` 中的用例 ID
- 对失败路径写清 `expected_failure_signal`
- 对平台特有路径写清 `platform_reason`
- 对不纳入范围的平台写清 `reason`

### 4.4 与后续执行对齐

在交付说明中明确：

- 后续应由谁消费这两个文件
- 哪些场景是发布阻塞项
- 哪些环境、账号或工具链仍需由项目侧准备

## 5. 输出约定

建议 `e2e-test-plan.md` 使用 `references/e2e-test-plan.template.md` 风格，按「验收标准 → 场景矩阵 → 测试用例与执行状态」组织；`e2e-spec.yaml` 使用稳定字段顺序。

若任务属于数字员工流程，建议在回复中直接给出两份文件路径。

## 6. 与其他技能和 Agent 的衔接

- `agents/product-manager.md`：PRD 的需求来源
- `skills/e2er/SKILL.md`：E2E 执行标准，消费本技能生成的结构化输入
- `agents/e2e-tester.md`：执行角色，按 `skills/e2er/SKILL.md` 补脚本、执行测试、回写状态与输出报告
- `rules/common/e2e-testing.md`：覆盖规则
- `rules/common/e2e-environment.md`：环境协议

---

# 四、行为边界

1. **不虚构实现细节**：接口、选择器、测试账号、环境地址未知时，必须标记待确认。
2. **不越权执行测试**：本技能只负责生成输入资产，不替代 `e2e-tester` 执行回归。
3. **不把平台全集写成默认范围**：没有明确要求的平台只能写入 `out_of_scope` 或 `未要求`。
4. **不以实现反推用例**：实现日志、changelog、接口契约、审查报告和源码只能用于后续执行排障或判断阻塞，不能参与生成 `e2e-test-plan.md` 与 `e2e-spec.yaml` 的业务规则。
5. **本技能不涉及生产代码 TDD**：若后续要补脚本或模板，按相应实现技能执行。

---

# 五、快速检查清单

- [ ] 已读取 `PRD.md`
- [ ] 已读取 `rules/common/e2e-testing.md`、`rules/common/e2e-platforms.md`、`rules/common/e2e-environment.md`
- [ ] 已产出 `e2e-test-plan.md`
- [ ] 已产出 `e2e-spec.yaml`
- [ ] `e2e-test-plan.md` 与 `e2e-spec.yaml` 只依据 PRD 生成，未参考实现日志、changelog、契约、审查报告或源码
- [ ] `e2e-spec.yaml` 中已明确本次指定平台和不在范围内的平台
- [ ] 每个纳入范围的平台已至少有主成功路径
- [ ] 关键风险已至少有一个失败路径或平台特有路径
- [ ] 未确认的信息已标记为待确认，而非自行补全
