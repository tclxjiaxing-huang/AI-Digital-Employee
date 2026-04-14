# Git 工作流程

> 本文件是提交信息与 Pull Request 的基础规范唯一权威。语言或领域目录只能补充分支命名、scope 建议、CI 示例，不重复定义提交格式。

## 提交信息格式

```text
<type>(<scope>): <subject>

<可选正文>
```

- `scope` 可选；跨多个模块或不需要强调领域时可以省略。
- `subject` 使用简洁祈使句，不带句号。

### Type

| Type | 说明 |
| ---- | ---- |
| `feat` | 新功能 |
| `fix` | 缺陷修复 |
| `docs` | 文档更新 |
| `refactor` | 重构 |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建、工具或维护项 |
| `ci` | CI/CD 相关 |

### 示例

```text
feat(api): 添加订单创建接口
fix: 修复空指针异常
docs(rules): 收口 Git 规范权威来源
```

注：通过 `~/.claude/settings.json` 全局禁用署名。

## Pull Request 工作流程

创建 PR 时：

1. 分析完整提交历史（不仅是最新提交）
2. 使用 `git diff [base-branch]...HEAD` 查看所有变更
3. 编写全面的 PR 摘要
4. 包含带 TODO 的测试计划
5. 如果是新分支，使用 `-u` 标志推送

## 提交前要求

- 所有自动化检查通过
- 已解决合并冲突
- 分支已与目标分支同步
- 文档、代码和测试保持同步

> 有关 git 操作前的完整开发流程（规划、TDD、提交前检查），
> 请参见 [development-workflow.md](./development-workflow.md)。
