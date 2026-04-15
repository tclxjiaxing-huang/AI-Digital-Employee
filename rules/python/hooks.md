# Python Hooks

> 本文件继承 [common/hooks.md](../common/hooks.md)，包含 Python 特定内容。

## PostToolUse Hooks

在 `~/.claude/settings.json` 中配置：

- **black/ruff**：编辑后自动格式化 `.py` 文件
- **mypy/pyright**：编辑 `.py` 文件后运行类型检查

## 推荐的 Hook 配置

```json
{
  "postToolUse": [
    {
      "tool": "Write",
      "hook": "ruff --fix"
    },
    {
      "tool": "Write",
      "filePattern": "*.py",
      "hook": "ruff check"
    }
  ]
}
```

## 警告

- 警告编辑文件中的 `print()` 语句（改用 `logging` 模块）
- 警告编辑文件中的 `TODO` 注释（使用 TODO 追踪工具）
