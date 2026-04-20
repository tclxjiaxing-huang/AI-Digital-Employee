---
name: unit-testing-baseline
description: Shared unit test quality bar across languages and frameworks. Use alongside language-specific testing skills to enforce isolation, determinism, meaningful assertions, and behavior-focused coverage.
origin: ECC
---

# 单元测试基座

跨项目通用的单元测试基座规则。

这个 skill 是统一底座，不是语言或框架的具体测试手册。

- 将本 skill 与对应技术栈测试 skill 一起使用，例如 `python-testing`、`golang-testing`、`kotlin-testing`、`csharp-testing`、`cpp-testing`，或仓库内其他专用测试 skill。
- 当任务涉及新功能、缺陷修复或完整 TDD 流程时，配合 `tdd-workflow` 使用。
- 发生较大改动后，如果需要构建、lint、覆盖率和 diff 校验，配合 `verification-loop` 使用。

## 何时激活

- 编写新的单元测试
- 修改或评审已有单元测试
- 判断一组单元测试是否达到可接受标准
- 为仓库定义统一的测试标准
- 执行单元测试并判断结果是否可信

## 适用边界

在以下场景激活本 skill：
- 定义跨语言统一的单元测试质量标准
- 约束隔离性、确定性和可维护性
- 约束 mock、fixture 和断言策略
- 定义被测单元的最小行为覆盖要求
- 单元测试评审标准与反模式识别

不要把本 skill 作为以下内容的主要来源：
- 框架专属测试语法
- 测试运行器配置、CLI 参数或依赖安装方式
- 集成测试、API 测试、数据库测试或 E2E 测试策略
- 语言专属的 fixture API、mock 库或 benchmark 工具用法

## 组合规则

规则应用顺序如下：

1. `unit-testing-baseline` 定义一条合格单元测试必须证明什么。
2. 技术栈专属 testing skill 定义在当前语言或框架下如何实现这条测试。
3. 当仓库本地约定更具体时，文件位置、命名和命令选择以仓库约定为准。

如果出现冲突：
- 质量要求和评审门槛以本 skill 为准
- 语法和工具用法以技术栈 skill 为准
- 文件布局、命名和命令选择以仓库本地约定为准

## 不可妥协的规则

- 测试外部可观察行为，不测试偶然的实现细节。
- 对被测行为至少覆盖正常路径、边界条件和失败路径。
- 保持测试具备确定性。控制时间、随机数、环境变量、区域设置以及进程级全局状态。
- 保持测试隔离。单个测试不得依赖执行顺序、共享可变状态或其他测试的结果。
- 保持测试快速。除非仓库明确另有定义，单元测试不应访问真实网络、真实数据库或其他缓慢的外部系统。
- 优先使用小而能表达意图的测试数据，不要依赖庞大 fixture。
- 只 mock 当前测试不打算验证的部分。
- 不要让覆盖率百分比代替对行为质量的判断。

## 最低验收标准

一条单元测试或一组单元测试，只有在满足以下全部条件时才算完整：

- 能证明主要预期行为
- 能证明至少一个重要边界或边缘情况
- 在相关场景下，能证明预期的失败或错误行为
- 断言会因真实缺陷或行为缺失而失败
- 能独立重复运行
- 不会为后续测试留下隐藏状态

## 评审流程

在编写或评审单元测试时：

1. 先阅读 [references/test-quality-bar.md](references/test-quality-bar.md)。
2. 如果涉及协作者、fake、stub 或种子数据，阅读 [references/mock-and-fixture-policy.md](references/mock-and-fixture-policy.md)。
3. 如果测试依赖 snapshot、宽泛相等断言或覆盖率说明，阅读 [references/assertion-and-coverage-policy.md](references/assertion-and-coverage-policy.md)。
4. 在关闭任务或批准测试变更前，阅读 [references/unit-test-review-checklist.md](references/unit-test-review-checklist.md)。
5. 如果测试集存在 flaky、缓慢、脆弱或难维护问题，阅读 [references/unit-test-anti-patterns.md](references/unit-test-anti-patterns.md)。

## 输出约定

新增或评审单元测试后，按以下格式总结结果：

```text
单元测试总结

已覆盖行为：
- ...

关键边界与失败场景：
- ...

隔离性控制：
- ...

未覆盖项或合理省略：
- ...
```
