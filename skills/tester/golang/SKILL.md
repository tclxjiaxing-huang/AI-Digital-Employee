# Go Testing

Go 测试模式，包括表格驱动测试、子测试、基准测试、模糊测试和测试覆盖率。

## TDD 工作流

```
RED     → 首先编写一个失败的测试
GREEN   → 编写最小代码使测试通过
REFACTOR → 在保持测试通过的同时改进代码
```

## 表格驱动测试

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
                t.Errorf("Add(%d, %d) = %d; want %d", tt.a, tt.b, got, tt.expected)
            }
        })
    }
}
```

## 子测试

```go
func TestUser(t *testing.T) {
    db := setupTestDB(t)

    t.Run("创建", func(t *testing.T) {
        user := &User{Name: "Alice"}
        err := db.CreateUser(user)
        if err != nil {
            t.Fatalf("CreateUser 失败：%v", err)
        }
    })

    t.Run("获取", func(t *testing.T) {
        user, err := db.GetUser("alice-id")
        if err != nil {
            t.Fatalf("GetUser 失败：%v", err)
        }
    })
}
```

## 使用接口进行模拟

```go
type UserRepository interface {
    GetUser(id string) (*User, error)
    SaveUser(user *User) error
}

type MockUserRepository struct {
    GetUserFunc  func(id string) (*User, error)
    SaveUserFunc func(user *User) error
}

func TestUserService(t *testing.T) {
    mock := &MockUserRepository{
        GetUserFunc: func(id string) (*User, error) {
            if id == "123" {
                return &User{ID: "123", Name: "Alice"}, nil
            }
            return nil, ErrNotFound
        },
    }

    service := NewUserService(mock)
    user, err := service.GetUserProfile("123")
    if err != nil {
        t.Fatalf("意外错误：%v", err)
    }
    if user.Name != "Alice" {
        t.Errorf("得到名称 %q; 期望 %q", user.Name, "Alice")
    }
}
```

## HTTP 处理器测试

```go
func TestAPIHandler(t *testing.T) {
    tests := []struct {
        name       string
        method     string
        path       string
        wantStatus int
    }{
        {"获取用户", http.MethodGet, "/users/123", http.StatusOK},
        {"未找到", http.MethodGet, "/users/999", http.StatusNotFound},
    }

    handler := NewAPIHandler()

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            req := httptest.NewRequest(tt.method, tt.path, nil)
            w := httptest.NewRecorder()
            handler.ServeHTTP(w, req)

            if w.Code != tt.wantStatus {
                t.Errorf("得到状态 %d; 期望 %d", w.Code, tt.wantStatus)
            }
        })
    }
}
```

## 基准测试

```go
func BenchmarkSort(b *testing.B) {
    data := generateRandomSlice(1000)
    b.ResetTimer()

    for i := 0; i < b.N; i++ {
        tmp := make([]int, len(data))
        copy(tmp, data)
        sort.Ints(tmp)
    }
}
```

## 模糊测试

```go
func FuzzParseJSON(f *testing.F) {
    f.Add(`{"name": "test"}`)
    f.Add(`{"count": 123}`)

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

# 运行带覆盖率
go test -cover ./...

# 运行带竞态检测
go test -race ./...

# 基准测试
go test -bench=. -benchmem ./...
```
