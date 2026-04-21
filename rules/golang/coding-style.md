# Go 编码风格

> 本文件继承 [../common/coding-style.md](../common/coding-style.md)，包含 Go 特定内容。

## 技术栈约束

### 核心框架

| 组件 | 版本 | 说明 |
|------|------|------|
| Go | 1.21+ | 主要版本 |
| Gin | 1.9.x | HTTP 框架 |
| GORM | 1.25.x | ORM |
| go-redis | 9.x | Redis 客户端 |
| Zap | 1.26.x | 日志 |
| Viper | 1.18.x | 配置管理 |

### 工具库

| 库 | 版本 | 说明 |
|-----|------|------|
| golang-jwt | 5.x | JWT 处理 |
| bcrypt | 0.1.x | 密码加密 |
| validator | 11.x | 参数验证 |
| testify | 1.8.x | 测试框架 |

## 适用策略

- **新项目默认**：本文件中的 Go 1.21+、Gin、GORM、go-redis、Zap、Viper 组合作为新服务默认模板。
- **存量维护**：若项目已使用 `chi`、`echo`、标准库 `net/http`、`sqlx`、`database/sql`、自研配置或日志库，普通功能开发默认跟随现状，不强制换栈。
- **迁移单列**：主版本升级、Web 框架切换、ORM 切换、日志 / 配置基座切换应作为显式迁移任务处理。

## 格式化

- **gofmt** 和 **goimports** 是强制性的 — 无需风格争论
- 运行 `go fmt` 和 `goimports` 保持代码格式一致

## 设计原则

- 接受接口，返回结构体
- 保持接口小（1-3 个方法）
- 使用函数式选项模式配置复杂结构

## 错误处理

始终使用上下文包装错误：

```go
if err != nil {
    return fmt.Errorf("创建用户失败: %w", err)
}
```

## 命名规范

- 包名：简短、全小写（`strings`、`json`）
- 类型和接口：`PascalCase`
- 函数和变量：`camelCase`
- 常量：`PascalCase` 或 `UPPER_SNAKE_CASE`
- 接口命名：以 `er` 结尾（`Reader`、`Writer`）

## 错误设计

- 定义自定义错误类型，而非返回字符串
- 错误作为值，使用 `errors.Is` 和 `errors.As` 检查

```go
type NotFoundError struct {
    Entity string
    ID     any
}

func (e *NotFoundError) Error() string {
    return fmt.Sprintf("%s not found: %v", e.Entity, e.ID)
}
```

## Context 使用

- 对跨边界、可能阻塞或需要传递取消信号的函数，传递 `context.Context` 作为第一个参数
- 对外部 I/O、数据库、RPC、HTTP 等调用使用超时和截止日期，避免资源泄漏
- 纯计算函数和简单本地 helper 不必为了形式统一而额外引入 `context`

```go
func FetchUser(ctx context.Context, id string) (*User, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    // ...
}
```

## 日志规范

```go
// pkg/logger/logger.go
var Log *zap.Logger

func Init(env string) {
    var config zap.Config
    if env == "production" {
        config = zap.NewProductionConfig()
    } else {
        config = zap.NewDevelopmentConfig()
    }
    Log, _ = config.Build()
}

// 使用
Log.Info("用户登录", zap.Int64("user_id", userID))
Log.Error("处理失败", zap.Error(err), zap.Int64("order_id", orderID))
```

## 参考

参见 skill: `golang-patterns` 获取全面的 Go 习惯用法和模式。
