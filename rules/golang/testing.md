# Go 测试

> 本文件继承 [common/testing.md](../common/testing.md)，包含 Go 特定内容。

## 框架

使用标准 `go test` 配合 **表驱动测试**。

```go
func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {"正数相加", 1, 2, 3},
        {"负数相加", -1, -2, -3},
        {"零", 0, 0, 0},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := Add(tt.a, tt.b)
            if got != tt.want {
                t.Errorf("Add(%d, %d) = %d, want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}
```

## 竞态检测

始终使用 `-race` 标志运行：

```bash
go test -race ./...
```

## 覆盖率

```bash
go test -cover ./...
go test -coverprofile=coverage.out && go tool cover -html=coverage.out
```

## Mock

使用接口进行依赖注入，便于测试时替换：

```go
type UserRepository interface {
    FindByID(ctx context.Context, id string) (*User, error)
    Save(ctx context.Context, user *User) error
}

// 测试时使用 mock 实现
type mockUserRepo struct {
    data map[string]*User
}

func (m *mockUserRepo) FindByID(ctx context.Context, id string) (*User, error) {
    return m.data[id], nil
}
```

## 参考

参见 skill: `golang-testing` 获取详细的 Go 测试模式和辅助工具。
