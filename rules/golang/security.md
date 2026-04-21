# Go 安全

> 本文件继承 [common/security.md](../common/security.md)，包含 Go 特定内容。

## 密钥管理

使用环境变量，绝不硬编码密钥：

```go
apiKey := os.Getenv("OPENAI_API_KEY")
if apiKey == "" {
    log.Fatal("OPENAI_API_KEY 未配置")
}
```

生产环境使用密钥管理器（AWS Secrets Manager、HashiCorp Vault）。

## 输入校验

- 验证所有外部输入
- 使用库进行结构化校验（`go-playground/validator`）

## SQL 注入防护

- 使用参数化查询，绝不拼接用户输入到 SQL
- 推荐使用 `database/sql` 的参数化功能

```go
// 错误
query := fmt.Sprintf("SELECT * FROM users WHERE name = '%s'", name)

// 正确
row := db.QueryRowContext(ctx, "SELECT * FROM users WHERE name = ?", name)
```

## Context 和超时

对数据库、HTTP、RPC 等外部 I/O 使用 `context.Context` 进行超时控制：

```go
ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
defer cancel()

// 在所有数据库和网络调用中传递 ctx
```

## 安全扫描

使用 **gosec** 进行静态安全分析：

```bash
gosec ./...
```

## 错误处理

- 永远不要在生产环境暴露堆栈跟踪
- 记录详细错误日志用于调试
