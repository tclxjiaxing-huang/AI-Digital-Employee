# skill-comply: 自动化合规性测量

Measures whether coding agents actually follow skills, rules, or agent definitions by:

1. Auto-generating expected behavioral sequences (specs) from any .md file
2. Auto-generating scenarios with decreasing prompt strictness (supportive → neutral → competing)
3. Running `claude -p` and capturing tool call traces via stream-json
4. Classifying tool calls against spec steps using LLM (not regex)
5. Checking temporal ordering deterministically
6. Generating self-contained reports with spec, prompts, and timelines

## 支持的目标

- **Skills** (`skills/*/SKILL.md`): Workflow skills like search-first, TDD guides
- **Rules** (`rules/common/*.md`): Mandatory rules like testing.md, security.md, git-workflow.md
- **Agent definitions** (`agents/*.md`): Whether an agent gets invoked when expected

## 何时激活

- 用户运行 `/skill-comply <path>`
- 用户询问 "is this rule actually being followed?"
- 在添加新规则/技能后，验证代理合规性
- 作为质量维护的一部分定期进行

## 使用方法

```bash
# 完整运行
python -m tests.skill_comply.scripts.run rules/common/testing.md

# 干运行（无成本，仅生成 spec 和 scenarios）
python -m tests.skill_comply.scripts.run --dry-run skills/backender/java/SKILL.md

# 自定义模型
python -m tests.skill_comply.scripts.run --gen-model haiku --model sonnet <path>
```

## 核心概念：提示独立性

测量技能/规则是否被遵循，即使提示没有明确支持它。

## 报告内容

报告是自包含的，包括：

1. 预期行为序列（自动生成的 spec）
2. 场景提示（每个严格级别的请求内容）
3. 每个场景的合规性分数
4. 带 LLM 分类标签的工具调用时间线

### 高级功能（可选）

对于熟悉 hooks 的用户，报告还包括针对低合规性步骤的 hook 推广建议。
