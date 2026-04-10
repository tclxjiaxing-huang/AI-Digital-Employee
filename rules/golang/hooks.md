# Go Hooks

> 本文件继承 [common/hooks.md](../common/hooks.md)，包含 Go 特定内容。

## PostToolUse Hooks

在 `~/.claude/settings.json` 中配置：

- **gofmt/goimports**：编辑后自动格式化 `.go` 文件
- **go vet**：编辑 `.go` 文件后运行静态分析
- **staticcheck**：在修改的包上运行扩展静态检查

## 推荐的 Hook 配置

```json
{
  "postToolUse": [
    {
      "tool": "Write",
      "filePattern": "*.go",
      "hook": "gofmt -w"
    },
    {
      "tool": "Write",
      "filePattern": "*.go",
      "hook": "goimports -w"
    }
  ]
}
```

## 警告

- 警告编辑文件中的硬编码密钥（使用环境变量）
- 警告使用 `panic()` 处理正常错误流程
