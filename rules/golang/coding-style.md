# Go 编码风格

> 本文件继承 [company/coding-style.md](../company/coding-style.md)，包含 Go 特定内容。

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

- 始终传递 `context.Context` 作为函数第一个参数
- 使用超时和截止日期防止资源泄漏

```go
func FetchUser(ctx context.Context, id string) (*User, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    // ...
}
```

## 参考

参见 skill: `golang-patterns` 获取全面的 Go 习惯用法和模式。
