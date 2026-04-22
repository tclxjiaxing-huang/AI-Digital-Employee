---
name: init-e2e-baseline
description: >-
  在业务仓库缺少 E2E 基线时启用；为 Web、H5、Electron 一期项目初始化 Playwright 基线、
  环境协议、脚本目录和最小 smoke/happy-path 用例。
---

# 一、技能概述

本技能用于给 **尚未建立 E2E 体系** 的业务仓库初始化最小可运行基线。当前一期只覆盖：

- Web + Playwright
- H5 + Playwright
- Electron + Playwright

目标是把仓库拉到“可补脚本、可执行、可出报告”的起点，而不是一次性覆盖所有端能力。

**核心原则：**

- **复用优先**：如果项目已有 E2E 框架，只补最小缺口，不引入第二套体系。
- **最小可运行**：至少落一条 smoke 和一条 happy path，不追求首轮全量覆盖。
- **环境先行**：先落环境协议、脚本入口、目录结构，再补业务场景。
- **结果可消费**：初始化后应能被 `e2e-tester` 用统一方式发现并执行。

---

# 二、用法

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. 业务仓库没有任何 E2E 目录、命令或报告模板。
2. 项目有零散测试，但没有统一的 `scripts/e2e/*`、环境说明和用例组织结构。
3. 需要在发布前快速补齐一个可运行的 Web、H5 或 Electron E2E 基线。
4. `agents/e2e-tester.md` 判断项目属于“无框架”或“脚本缺失待补”。

## 何时不用

以下情况 **不应** 把本技能当作主要入口：

1. 项目已经有稳定 E2E 框架和命令，只需要补业务脚本。
2. 本次任务只要求运行现有回归，不涉及基线初始化。
3. 项目需要原生移动端或小程序基线，而不是一期的 Playwright 模板。

---

# 三、技能内容

## 1. 前置条件

开始前至少确认：

1. 已读取业务仓库根目录 `AGENTS.md`。
2. 已读取 `rules/common/e2e-testing.md` 与 `rules/common/e2e-environment.md`。
3. 已检查项目当前是否已有 E2E 依赖、目录、脚本或 CI 入口。
4. 已确认项目包管理器，不混用 `npm`、`pnpm`、`yarn`。

## 2. 一期默认产物

初始化时，优先按以下结构落地：

- `docs/testing/e2e-env.md`
- `docs/testing/e2e-accounts.md`
- `scripts/e2e/check-env.sh`
- `scripts/e2e/bootstrap.sh`
- `scripts/e2e/seed-data.sh`
- `scripts/e2e/teardown-data.sh`
- `e2e/fixtures.ts`
- `e2e/pages/*`
- `e2e/smoke.spec.ts`
- `playwright.config.ts`

模板基线放在：

- `templates/e2e/web-playwright/README.md`
- `templates/e2e/h5-playwright/README.md`
- `templates/e2e/electron-playwright/README.md`

## 3. 平台选择规则

1. Web 需求优先使用 `templates/e2e/web-playwright/`
2. H5 需求优先使用 `templates/e2e/h5-playwright/`
3. Electron 需求优先使用 `templates/e2e/electron-playwright/`
4. 如果一个仓库同时覆盖 Web 与 H5，优先保留一套 Playwright 配置，再按项目目录拆场景

## 4. 初始化步骤

### 4.1 先查现状

检查以下内容：

- 是否已有 `playwright.config.*`
- 是否已有 `e2e/` 或 `tests/e2e/`
- 是否已有 `scripts/e2e/*`
- 是否已有 `docs/testing/e2e-env.md`
- 是否已有 `package.json` 中的 E2E 命令

若已有稳定方案，停止初始化，仅补齐缺项。

### 4.2 落环境协议

先补：

- 环境说明
- 账号说明
- `check-env`
- `bootstrap`
- `seed-data`
- `teardown-data`

没有这层协议时，不直接开写业务用例。

### 4.3 落最小脚本

至少提供：

- 1 条 smoke
- 1 条 happy path
- 1 套 fixture
- 1 个 page object 或驱动封装入口

### 4.4 固化报告出口

初始化后，项目应约定：

- `e2e-report.md`
- `e2e-result.json`
- 截图、trace、video 的保存目录

## 5. TDD 实施

本技能会创建和修改脚本、配置、测试文件，必须遵循 **RED → GREEN → REFACTOR**。

1. **RED**：先落一个会失败的 smoke 场景，并运行它确认失败原因与“页面或流程尚未可测”一致。
2. **GREEN**：补齐最小配置、fixture、页面对象和环境脚本，让 smoke 场景可以执行并通过。
3. **REFACTOR**：在 smoke 通过后整理目录、命名和公共工具，再补 happy path。
4. **禁止**：
   - 先引入第二套框架再思考复用
   - 用长时间 `sleep` 让模板“看起来能跑”
   - 不写环境协议，直接把账号和地址硬编码进脚本
   - 在没有确认包管理器的情况下直接改锁文件

**验证命令：**

- `pnpm exec playwright test e2e/smoke.spec.ts`
- `npm exec playwright test e2e/smoke.spec.ts`
- `npx playwright test e2e/smoke.spec.ts`

执行时只选择与项目包管理器匹配的一条。

## 6. 完成定义

满足以下条件才算初始化完成：

1. `check-env` 能清晰报告环境状态
2. `bootstrap` 能完成最小准备
3. smoke 场景能执行
4. happy path 已有最小骨架
5. 目录、命令和报告出口已固定

## 7. 与其他技能和 Agent 的衔接

- `skills/e2er/SKILL.md`：在基线上补业务场景
- `agents/e2e-tester.md`：判断项目是否属于待初始化
- `rules/common/e2e-environment.md`：环境协议权威入口

---

# 四、行为边界

1. **不强推新框架**：项目已有稳定 E2E 体系时，不得改成 Playwright 基线。
2. **不覆盖二期范围**：本技能一期不负责 iOS、Android、小程序基线。
3. **不省略环境协议**：缺少 `check-env`、`bootstrap`、数据脚本时，不得宣称基线已完成。
4. **不虚构测试通过**：没有实际执行 smoke 时，必须如实说明。

---

# 五、快速检查清单

- [ ] 已确认项目是否已有 E2E 方案
- [ ] 已读取 `rules/common/e2e-testing.md` 与 `rules/common/e2e-environment.md`
- [ ] 已按项目包管理器选择真实验证命令
- [ ] 已落 `docs/testing/e2e-env.md` 与 `docs/testing/e2e-accounts.md`
- [ ] 已落 `scripts/e2e/check-env.sh`、`bootstrap.sh`、`seed-data.sh`、`teardown-data.sh`
- [ ] 已落 smoke 和 happy path 基线
- [ ] 已固定 `e2e-report.md` 与 `e2e-result.json` 出口
- [ ] 未引入第二套 E2E 框架
