---
name: e2er
description: >-
  在需要执行端到端测试、补齐 E2E 执行脚本、检查 E2E 环境或输出结构化测试结果时启用；
  要求消费 PRD 派生的 e2e-spec.yaml 与 e2e-test-plan.md，并遵循环境协议和结果格式。
---

# 一、技能概述

本技能用于指导 **主会话或 E2E 测试子 Agent** 在业务仓库中完成 E2E 执行工作。它不负责从 PRD 规划测试场景，也不替代业务仓库的具体命令和平台工具链，而是定义一个稳定的执行闭环：

1. 读取 PRD 派生的 `e2e-spec.yaml` 与 `e2e-test-plan.md`
2. 检查环境协议
3. 补齐或复用脚本
4. 执行回归
5. 产出 `e2e-report.md` 与 `e2e-result.json`

**核心原则：**

- **输入结构化**：优先消费 `e2e-spec.yaml`，而不是直接从 PRD 自由提取。
- **PRD 派生输入**：`e2e-spec.yaml` 与 `e2e-test-plan.md` 必须来自 PRD；不得用实现日志、changelog、契约或源码反推测试范围。
- **环境先于执行**：先跑 `check-env`，后谈脚本与回归。
- **范围显式化**：只对本次指定平台负责。
- **结果结构化**：除了报告，还必须产出可机读的 `e2e-result.json`。
- **项目规范优先**：业务仓库 `AGENTS.md`、CI 配置和测试目录高于本技能。

---

# 二、用法

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. 需要为新功能、关键改造或严重缺陷补充端到端测试。
2. 需要根据 `e2e-spec.yaml` 执行指定平台的关键流程验证。
3. 需要补齐 E2E 脚本、报告模板或结果出口。
4. 主会话需要委派 `agents/e2e-tester.md` 执行 E2E 脚本实现、测试执行和报告整理。
5. 项目已有 E2E 体系，但缺少统一的环境协议和结构化结果。

## 何时不用

以下情况 **不应** 把本技能当作主要入口：

1. 当前任务只涉及单元测试或集成测试。
2. 用户只是询问测试框架选型，不要求当前仓库落地 E2E 内容。
3. 项目已有更严格的 E2E 执行标准且用户要求仅按项目侧规则执行。
4. 当前任务是从 PRD 生成 `e2e-test-plan.md` 或 `e2e-spec.yaml`；此时使用 `skills/e2e-scenario-planner/SKILL.md`。

---

# 三、技能内容

## 1. 前置条件

开始执行 E2E 前，至少完成以下读取与确认：

1. 读取业务仓库根目录 `AGENTS.md`。
2. 读取当前需求目录中的 `PRD.md`。
3. 优先读取 PRD 同目录的 `e2e-spec.yaml` 与 `e2e-test-plan.md`；若缺失，先转入 `skills/e2e-scenario-planner/SKILL.md` 仅根据 PRD 补齐，本技能不自行规划场景。
4. 读取以下规则：
   - `rules/common/e2e-testing.md`
   - `rules/common/e2e-platforms.md`
   - `rules/common/e2e-environment.md`

## 2. 标准输入与输出

### 2.1 标准输入

优先按以下顺序读取：

1. `e2e-spec.yaml`
2. `e2e-test-plan.md`
3. `PRD.md`

上述输入必须是 PRD 派生资产。实现日志、changelog、接口契约和源码只能用于执行阶段排障、定位失败原因或判断阻塞，不能参与生成或修改 `e2e-spec.yaml` 与 `e2e-test-plan.md` 的业务规则。

若 `e2e-spec.yaml` 或 `e2e-test-plan.md` 缺失、来源不明或不满足 PRD-only 约束，先停止执行并交给 `skills/e2e-scenario-planner/SKILL.md` 处理。

### 2.2 标准输出

无论是否补脚本，至少输出：

1. `e2e-report.md`
2. `e2e-result.json`

建议与 `PRD.md` 同目录输出；若项目另有约定，以项目为准。

## 3. 环境协议

执行前必须检查业务仓库是否提供以下入口或等价命令：

- `scripts/e2e/check-env.sh`
- `scripts/e2e/bootstrap.sh`
- `scripts/e2e/seed-data.sh`
- `scripts/e2e/teardown-data.sh`
- `docs/testing/e2e-env.md`
- `docs/testing/e2e-accounts.md`

缺失时按以下方式处理：

- 项目已有框架但缺脚本：补最小入口
- 项目无框架：转交 `skills/init-e2e-baseline/SKILL.md`
- 缺账号、构建产物、宿主工具：标记阻塞，不得伪造通过

## 4. 补齐策略分级

当当前项目缺少 E2E 所需依赖、脚本或环境时，统一使用以下分级：

- **A 类：本地未安装**
  - 项目已声明依赖，仅本地缺失
  - 可按项目包管理器与审批要求最小补齐
- **B 类：脚本缺失**
  - 项目已有框架，但缺少 `check-env`、执行命令或报告出口
  - 可补最小脚本，不重建目录
- **C 类：项目无框架**
  - 不擅自新增第二套方案
  - 应输出基线建议，并优先使用 `skills/init-e2e-baseline/SKILL.md`
- **D 类：环境或账号缺失**
  - 直接标记阻塞
  - 写清人工准备步骤和残余风险

## 5. 分步流程

### 5.1 识别范围

从 `e2e-spec.yaml` 读取：

- `scope_platforms`
- `happy_paths`
- `failure_paths`
- `platform_specific_paths`
- `out_of_scope`
- `release_blockers`

若 `e2e-spec.yaml` 缺失这些字段，不进入执行，先补规格。

### 5.2 检查环境

按项目命令运行 `check-env`，并记录：

- 环境状态
- 缺失分类
- 是否需要 `bootstrap`

若 `check-env` 不存在，但项目有等价脚本，可按项目入口执行；否则归类为 `脚本缺失`。

### 5.3 准备数据

执行 `seed-data` 前，先确认：

- 账号来源
- 数据清理策略
- 是否影响其他环境

没有可重复初始化的数据入口时，必须在报告中标为风险。

### 5.4 执行最小场景

先执行：

1. smoke
2. 一个主成功路径
3. 一个关键失败路径或平台特有路径

确认失败原因符合预期后，再扩大回归范围。

### 5.5 产出结果

`e2e-report.md` 用于人读，`e2e-result.json` 用于主流程或 CI 消费。

`e2e-result.json` 最低字段：

- `requirement_id`
- `platforms_requested`
- `platforms_executed`
- `scenarios_total`
- `passed`
- `failed`
- `blocked`
- `not_required`
- `missing_dependencies`
- `missing_scripts`
- `missing_env`
- `commands_run`
- `artifacts`
- `release_decision`
- `next_actions`

## 6. TDD 实施

本技能会编写和修改测试脚本，必须遵循 **RED → GREEN → REFACTOR**。

1. **RED**：先写或补一个失败的 E2E 场景，并确认失败原因与当前缺口一致。
2. **GREEN**：补最小脚本或配置让场景通过。
3. **REFACTOR**：在场景通过后抽取页面对象、公共等待逻辑和 fixture。
4. **禁止**：
   - 跳过 `check-env`
   - 直接写“全部通过”但没有 `commands_run`
   - 用长时间 `sleep` 掩盖同步问题
   - 缺规格时靠猜测直接补脚本

## 7. 交付要求

完成 E2E 任务后，至少交付以下适用项：

1. 测试脚本改动
2. `e2e-report.md`
3. `e2e-result.json`
4. 实际执行命令
5. artifacts 路径
6. 阻塞分类和下一步建议

---

# 四、行为边界

1. **不把结构化输入降级回自由文本**：有 `e2e-spec.yaml` 时不得绕过。
2. **不绕过环境协议**：未检查环境前，不得宣称已可执行。
3. **不强推新框架**：项目已有稳定方案时不得切换体系。
4. **不虚构多端覆盖**：只跑了 Web，不得宣称 H5 或 Electron 已覆盖。
5. **不混淆状态**：未要求、阻塞、待补、失败必须分类清晰。
6. **不以实现反推规格**：PRD 之外的信息只用于排障和阻塞说明，不用于新增或改写 E2E 用例与场景。
7. **不替代场景规划技能**：本技能不负责生成 `e2e-test-plan.md` 或 `e2e-spec.yaml`；缺失时转 `e2e-scenario-planner`。

---

# 五、快速检查清单

- [ ] 已读取 `e2e-spec.yaml`
- [ ] 已读取 `e2e-test-plan.md`
- [ ] 已确认 `e2e-spec.yaml` 与 `e2e-test-plan.md` 为 PRD 派生输入
- [ ] 已读取 `rules/common/e2e-testing.md`、`rules/common/e2e-platforms.md`、`rules/common/e2e-environment.md`
- [ ] 已执行或检查 `check-env`
- [ ] 已明确使用 A/B/C/D 哪一种补齐策略
- [ ] 已执行最小 smoke 和至少一个关键场景
- [ ] 已输出 `e2e-report.md`
- [ ] 已输出 `e2e-result.json`
- [ ] `commands_run` 与 artifacts 路径已记录
- [ ] 未要求、阻塞、待补、失败已明确分类
