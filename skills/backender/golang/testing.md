# Go 测试模式

编写可靠、可维护测试的综合 Go 测试模式，遵循 TDD 方法论。示例默认按常见 Go 服务分层展开；若项目已有自定义测试 harness、monorepo 工具链或特定 runtime，优先沿用现状。

## Go 的 TDD 工作流

### RED-GREEN-REFACTOR 循环

```
RED     -> 首先编写一个失败的测试
GREEN   -> 编写最小代码使测试通过
REFACTOR -> 在保持测试通过的同时改进代码
REPEAT  -> 继续下一个需求
```

## 表格驱动测试

Go 测试的标准模式。用最少的代码实现全面覆盖。

```go
func TestAdd(t *testing.T) {
    tests := []struct {
        name     string
        a, b     int
        expected int
    }{
        {"正数", 2, 3, 5},
        {"负数", -1, -2, -3},
        {"零值", 0, 0, 0},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := Add(tt.a, tt.b)
            if got != tt.expected {
                t.Errorf("Add(%d, %d) = %d; want %d",
                    tt.a, tt.b, got, tt.expected)
            }
        })
    }
}
```

## 子测试和并行测试

```go
func TestUser(t *testing.T) {
    db := setupTestDb(t)

    t.Run("创建", func(t *testing.T) {
        user := &User{Name: "Alice"}
        err := db.CreateUser(user)
        if err != nil {
            t.Fatalf("CreateUser 失败：%v", err)
        }
    })
}

func TestParallel(t *testing.T) {
    for _, tt := range tests {
        tt := tt
        t.Run(tt.name, func(t *testing.T) {
            t.Parallel()
            result := Process(tt.input)
            // 断言...
        })
    }
}
```

## 测试辅助函数

```go
func setupTestDb(t *testing.T) *sql.DB {
    t.Helper()
    db, err := sql.Open("sqlite3", ":memory:")
    if err != nil {
        t.Fatalf("打开数据库失败：%v", err)
    }
    t.Cleanup(func() { db.Close() })
    return db
}
```

## 基准测试

```go
func BenchmarkProcess(b *testing.B) {
    data := generateTestData(1000)
    b.ResetTimer()
    for i := 0; i < b.N; i++ {
        Process(data)
    }
}
```

## 模糊测试（Go 1.18+）

```go
func FuzzParseJSON(f *testing.F) {
    f.Add(`{"name": "test"}`)
    f.Fuzz(func(t *testing.T, input string) {
        var result map[string]interface{}
        err := json.Unmarshal([]byte(input), &result)
        if err != nil {
            return
        }
        _, err = json.Marshal(result)
        if err != nil {
            t.Errorf("成功 Unmarshal 后 Marshal 失败：%v", err)
        }
    })
}
```

## 测试命令

```bash
# 运行所有测试
go test ./...

# 带竞态检测
go test -race ./...

# 带覆盖率
go test -cover ./...

# 模糊测试
go test -fuzz=FuzzParse -fuzztime=30s ./...
```

## 最佳实践

**做：**
- 首先编写测试（TDD）
- 使用表格驱动测试实现全面覆盖
- 测试行为，而非实现
- 对独立测试使用 `t.Parallel()`

**不做：**
- 直接测试私有函数
- 在测试中使用 `time.Sleep()`
- 忽略不稳定的测试
