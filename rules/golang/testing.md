# Go 测试规范

> 本文件继承 [company/coding-style.md](../company/coding-style.md)，包含 Go 特定测试规范。

## 一、测试框架

| 类型 | 工具 | 用途 |
|------|------|------|
| 标准库 | `testing` | 基础测试框架 |
| Mock | **gomock** / **go-sqlmock** | 接口模拟 |
| BDD | **ginkgo** / **gomega** | 行为驱动测试（可选） |
| Benchmark | `testing.B` | 性能基准测试 |

### 标准测试结构

```go
package service_test  // _test 包隔离测试

import (
    "testing"
    "context"
)

func TestCreateTask(t *testing.T) {
    // 测试内容
}
```

## 二、表驱动测试

### 2.1 基础表驱动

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
        {"混合", -1, 2, 1},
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

### 2.2 嵌套表驱动

```go
func TestTaskService_Create(t *testing.T) {
    testCases := []struct {
        name        string
        input       CreateTaskInput
        setupMock   func(*MockRepository)
        wantErr     bool
        errContains string
    }{
        {
            name: "成功创建任务",
            input: CreateTaskInput{Title: "Test Task", ProjectID: "proj_1"},
            setupMock: func(m *MockRepository) {
                m.On("FindProjectByID", "proj_1").Return(&Project{ID: "proj_1"}, nil)
                m.On("Create", mock.Anything).Return(&Task{ID: "task_1"}, nil)
            },
            wantErr: false,
        },
        {
            name: "项目不存在",
            input: CreateTaskInput{Title: "Test", ProjectID: "nonexistent"},
            setupMock: func(m *MockRepository) {
                m.On("FindProjectByID", "nonexistent").Return(nil, ErrNotFound)
            },
            wantErr:     true,
            errContains: "not found",
        },
        {
            name: "标题为空",
            input: CreateTaskInput{Title: "", ProjectID: "proj_1"},
            setupMock: func(m *MockRepository) {},
            wantErr:     true,
            errContains: "title",
        },
    }

    for _, tc := range testCases {
        t.Run(tc.name, func(t *testing.T) {
            repo := NewMockRepository(t)
            tc.setupMock(repo)
            
            svc := NewTaskService(repo)
            _, err := svc.Create(context.Background(), tc.input)

            if tc.wantErr {
                if err == nil {
                    t.Errorf("expected error containing %q, got nil", tc.errContains)
                    return
                }
                if !strings.Contains(err.Error(), tc.errContains) {
                    t.Errorf("error %q does not contain %q", err.Error(), tc.errContains)
                }
                return
            }

            if err != nil {
                t.Errorf("unexpected error: %v", err)
            }
        })
    }
}
```

## 三、Mock 生成

### 3.1 使用 gomock

```bash
go install github.com/golang/mock/mockgen@latest
```

```go
// repository.go

type TaskRepository interface {
    FindByID(ctx context.Context, id string) (*Task, error)
    Create(ctx context.Context, task *Task) (*Task, error)
    Update(ctx context.Context, task *Task) (*Task, error)
    Delete(ctx context.Context, id string) error
    FindByProjectID(ctx context.Context, projectID string) ([]*Task, error)
}
```

```bash
# 生成 mock
mockgen -source=repository.go -destination=repository_mock.go -package=repository
```

### 3.2 Mock 使用示例

```go
import "project/internal/modules/tasks/repository"

func TestTaskService_Create(t *testing.T) {
    ctrl := gomock.NewController(t)
    defer ctrl.Finish()

    mockRepo := repository.NewMockTaskRepository(ctrl)
    service := NewTaskService(mockRepo)

    ctx := context.Background()
    task := &Task{Title: "Test", ProjectID: "proj_1"}

    mockRepo.EXPECT().
        FindByID(ctx, "proj_1").
        Return(&Project{ID: "proj_1"}, nil)
    mockRepo.EXPECT().
        Create(ctx, mockRepo.Anything()).
        Return(&Task{ID: "task_1", Title: "Test"}, nil)

    result, err := service.Create(ctx, task)

    if err != nil {
        t.Errorf("unexpected error: %v", err)
    }
    if result.ID != "task_1" {
        t.Errorf("expected ID task_1, got %s", result.ID)
    }
}
```

## 四、测试组织

### 4.1 目录结构

```
internal/
└── modules/
    └── tasks/
        ├── service.go
        ├── repository.go
        ├── repository_test.go      # 单元测试
        └── service_test.go         # 服务测试

test/
└── integration/                    # 集成测试
    └── tasks_test.go
```

### 4.2 命名规范

```go
// 文件: <module>_test.go
// Test 函数: Test<Method>_<Scenario>
// Subtest: t.Run("场景描述", ...)

// 示例
func TestTaskService_Create_Success(t *testing.T) { ... }
func TestTaskService_Create_ProjectNotFound(t *testing.T) { ... }
func TestTaskService_Create_ValidationError(t *testing.T) { ... }
```

## 五、集成测试

### 5.1 Testcontainers

```go
import (
    "context"
    "testing"
    "github.com/testcontainers/testcontainers-go"
    "github.com/testcontainers/testcontainers-go/modules/postgres"
)

func TestTaskRepository_Integration(t *testing.T) {
    if testing.Short() {
        t.Skip("skipping integration test in short mode")
    }

    ctx := context.Background()

    container, err := postgres.Run(ctx,
        "postgres:16-alpine",
        postgres.WithDatabase("testdb"),
        postgres.WithUsername("test"),
        postgres.WithPassword("test"),
    )
    if err != nil {
        t.Fatal(err)
    }
    defer func() {
        if err := container.Terminate(ctx); err != nil {
            t.Logf("failed to terminate container: %s", err)
        }
    }()

    // 连接数据库
    connStr, err := container.ConnectionString(ctx)
    if err != nil {
        t.Fatal(err)
    }

    repo := NewTaskRepository(connStr)
    
    // 测试用例
    task := &Task{Title: "Integration Test"}
    saved, err := repo.Create(ctx, task)
    if err != nil {
        t.Fatalf("failed to create task: %v", err)
    }

    found, err := repo.FindByID(ctx, saved.ID)
    if err != nil {
        t.Errorf("failed to find task: %v", err)
    }

    if found.Title != task.Title {
        t.Errorf("expected title %q, got %q", task.Title, found.Title)
    }
}
```

### 5.2 测试数据库配置

```go
// internal/modules/tasks/db_test.go

func TestMain(m *testing.M) {
    // 设置测试数据库
    os.Setenv("DB_HOST", "localhost")
    os.Setenv("DB_PORT", "5432")
    os.Setenv("DB_NAME", "testdb")
    os.Setenv("DB_USER", "test")
    os.Setenv("DB_PASSWORD", "test")

    code := m.Run()
    os.Exit(code)
}
```

## 六、Benchmark 测试

```go
func BenchmarkTaskService_Create(b *testing.B) {
    ctrl := gomock.NewController(b)
    defer ctrl.Finish()

    mockRepo := repository.NewMockTaskRepository(ctrl)
    mockRepo.EXPECT().FindByID(gomock.Any(), gomock.Any()).Return(&Project{ID: "1"}, nil)
    mockRepo.EXPECT().Create(gomock.Any(), gomock.Any()).Return(&Task{ID: "1"}, nil)

    svc := NewTaskService(mockRepo)
    ctx := context.Background()

    b.ResetTimer()
    for i := 0; i < b.N; i++ {
        _, _ = svc.Create(ctx, &Task{Title: "Bench", ProjectID: "1"})
    }
}

// 运行
// go test -bench=. -benchmem ./internal/modules/tasks/...
```

## 七、覆盖率

### 7.1 覆盖率目标

| 层级 | 目标 | 说明 |
|------|------|------|
| Service 层 | 80%+ | 业务逻辑必须高覆盖 |
| Repository 层 | 70%+ | 数据访问逻辑 |
| 整体 | 60%+ | 全项目覆盖率 |

### 7.2 运行覆盖率

```bash
# 基础覆盖率
go test -cover ./...

# 详细覆盖率报告
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out -o coverage.html

# 检查覆盖率是否达标
go test -coverprofile=coverage.out ./... && \
go tool cover -func=coverage.out | grep total
```

### 7.3 覆盖率检测脚本

```bash
#!/bin/bash
# scripts/coverage.sh

COVERAGE=$(go test -coverprofile=coverage.out ./... 2>/dev/null \
    && go tool cover -func=coverage.out | grep total | awk '{print $3}' | sed 's/%//')

echo "Coverage: ${COVERAGE}%"

if (( $(echo "$COVERAGE < 60" | bc -l) )); then
    echo "Coverage below 60%, failing"
    exit 1
fi
```

## 八、竞态检测

### 8.1 竞态测试

```bash
go test -race ./...
```

### 8.2 并发安全测试

```go
func TestTaskService_ConcurrentCreate(t *testing.T) {
    ctrl := gomock.NewController(t)
    defer ctrl.Finish()

    mockRepo := repository.NewMockTaskRepository(ctrl)
    mockRepo.EXPECT().Create(gomock.Any(), gomock.Any()).Return(&Task{ID: "1"}, nil).AnyTimes()

    svc := NewTaskService(mockRepo)
    ctx := context.Background()

    var wg sync.WaitGroup
    for i := 0; i < 100; i++ {
        wg.Add(1)
        go func(idx int) {
            defer wg.Done()
            _, _ = svc.Create(ctx, &Task{
                Title:     fmt.Sprintf("Task %d", idx),
                ProjectID: "proj_1",
            })
        }(i)
    }

    wg.Wait()
}
```

## 九、TDD 流程

### 9.1 红-绿-重构

```go
// Step 1: RED - 编写失败的测试
func TestTaskService_Create_Success(t *testing.T) {
    repo := NewMockTaskRepository(t)
    svc := NewTaskService(repo)
    
    // 期望调用但尚未实现
    repo.EXPECT().Create(gomock.Any(), gomock.Any()).Return(&Task{ID: "1"}, nil)
    
    result, err := svc.Create(context.Background(), &Task{Title: "Test"})
    
    if err != nil {
        t.Errorf("unexpected error: %v", err)
    }
    if result.ID != "1" {
        t.Errorf("expected ID 1, got %s", result.ID)
    }
}

// Step 2: GREEN - 最小实现
func (s *TaskService) Create(ctx context.Context, task *Task) (*Task, error) {
    return &Task{ID: "1", Title: task.Title}, nil
}

// Step 3: REFACTOR - 完善实现
func (s *TaskService) Create(ctx context.Context, task *Task) (*Task, error) {
    created, err := s.repo.Create(ctx, task)
    if err != nil {
        return nil, fmt.Errorf("create task: %w", err)
    }
    return created, nil
}
```

### 9.2 禁止事项

- **禁止跳过测试直接实现功能**
- **禁止测试只覆盖正常路径**
- **禁止在单元测试中连接真实数据库**
- **禁止硬编码测试数据**
- **禁止提交未通过竞态检测的代码**

## 十、参考

- `rules/common/testing.md` - 通用测试规范
- `rules/golang/coding-style.md` - Go 编码规范
- `skills/golang-testing/SKILL.md` - Go 测试高级模式
