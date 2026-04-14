# Git 工作流程

## 提交信息格式

```text
<类型>: <描述>

<可选正文>
```

类型：feat、fix、refactor、docs、test、chore、perf、ci

注：通过 `~/.claude/settings.json` 全局禁用署名。

## Pull Request 工作流程

创建 PR 时：

1. 分析完整提交历史（不仅是最新提交）
2. 使用 `git diff [base-branch]...HEAD` 查看所有变更
3. 编写全面的 PR 摘要
4. 包含带 TODO 的测试计划
5. 如果是新分支，使用 `-u` 标志推送

> 有关 git 操作前的完整开发流程（规划、TDD、提交前检查），
> 请参见 [development-workflow.md](./development-workflow.md)。
