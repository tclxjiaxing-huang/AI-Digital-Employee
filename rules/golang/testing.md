# Go 测试规范

> 本文件继承 [../common/testing.md](../common/testing.md)，包含 Go 特定测试规范。示例默认按 Go 服务常见分层与 runtime 组织展开，项目已有测试入口和工具链时优先沿用现状。

## 一、测试框架

| 类型 | 工具 | 用途 |
|------|------|------|
| 标准库 | `testing` | 基础测试框架 |
| Mock | **gomock** | 接口模拟 |
| BDD | **ginkgo** / **gomega** | 行为驱动测试（可选） |
| HTTP 测试 | **net/http/httptest** | HTTP 服务测试 |
| Benchmark | `testing.B` | 性能基准测试 |

## 适用策略

- **新项目默认**：可建立单元、集成、契约、E2E 与竞态检测的完整验证链路。
- **存量维护**：优先补触达路径回归测试、特征测试或最小集成冒烟，不强推一次补齐整仓测试体系。
- **升级迁移**：先锁定迁移前行为，再用同一批测试验证兼容范围。

### 安装依赖

```bash
go install github.com/golang/mock/mockgen@latest
go install github.com/stretchr/testify@latest       # 断言库
go install github.com/testcontainers/testcontainers-go@latest  # 容器化测试
```

## 二、测试分层架构

### 2.1 四层测试模型

```
┌─────────────────────────────────────────────────────────────┐
│                    E2E Tests (E2E)                        │
│         真实 HTTP 调用，完整 Runtime（DB/Redis/MQ）          │
├─────────────────────────────────────────────────────────────┤
│                 Integration Tests (集成测试)               │
│          真实数据库，Mock 外部服务                          │
├─────────────────────────────────────────────────────────────┤
│                  Unit Tests (单元测试)                     │
│               Mock 所有依赖，仅测业务逻辑                   │
├─────────────────────────────────────────────────────────────┤
│                  Contract Tests (契约测试)                 │
│                    API 接口契约验证                        │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 各层特点

| 层级 | 速度 | 真实性 | 隔离性 | 使用场景 |
|------|------|--------|--------|----------|
| Unit | ~1ms | 低 | 高 | 业务逻辑、TDD |
| Integration | ~100ms | 中 | 中 | Repository、Service |
| E2E | ~1s | 高 | 低 | API、完整流程 |

## 三、Test Runtime 规范

### 3.1 为什么需要 Runtime

```
单元测试（Mock）→ 业务逻辑正确
     ↓
集成测试（真实DB）→ 数据层正确
     ↓
E2E 测试（完整Runtime）→ 部署正确
```

**关键点**：TDD 的"绿"不只是跑通，而是验证**真实的运行时行为**。

### 3.2 Runtime 组件矩阵

| 组件 | 用途 | 测试方式 | 本地启动 |
|------|------|----------|----------|
| PostgreSQL | 主数据库 | Testcontainers / 本地 Docker | `docker compose up -d postgres` |
| Redis | 缓存/会话 | Mock 或 Testcontainers | `docker compose up -d redis` |
| RabbitMQ | 消息队列 | Mock 或 Testcontainers | `docker compose up -d rabbitmq` |
| MySQL | 兼容 MySQL 的场景 | Testcontainers | `docker compose up -d mysql` |
| S3 | 文件存储 | moto mock | `docker compose up -d localstack` |

### 3.3 开发环境 Runtime 启动

```bash
# 启动完整测试 Runtime
docker compose -f docker-compose.test.yml up -d

# 等待服务就绪
docker compose -f docker-compose.test.yml exec -T postgres pg_isready -U test -d testdb

# 查看 Runtime 状态
docker compose -f docker-compose.test.yml ps

# 停止 Runtime
docker compose -f docker-compose.test.yml down -v
```

### 3.4 docker-compose.test.yml 示例

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5432:5432"
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test -d testdb"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  mysql:
    image: mysql:8
    environment:
      MYSQL_DATABASE: testdb
      MYSQL_USER: test
      MYSQL_PASSWORD: test
    ports:
      - "3306:3306"
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "test", "-ptest"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_test_data:
```

### 3.5 环境变量配置

```bash
# .env.test
# 数据库
DATABASE_URL=postgres://test:test@localhost:5432/testdb?sslmode=disable
DATABASE_POOL_SIZE=5

# Redis
REDIS_URL=redis://localhost:6379/0

# MySQL (如果使用)
MYSQL_URL=test:test@tcp(localhost:3306)/testdb?charset=utf8mb4

# 应用
APP_ENV=test
LOG_LEVEL=debug
```

## 四、测试组织

### 4.1 目录结构

```
internal/
├── modules/
│   └── tasks/
│       ├── service.go
│       ├── repository.go
│       ├── dto.go
│       ├── service_test.go           # 单元测试
│       └── repository_test.go        # 集成测试
│
└── tests/
    ├── integration/                  # 集成测试
    │   ├── task_api_test.go
    │   └── fixtures_test.go
    └── e2e/                         # E2E 测试
        ├── task_workflow_test.go
        └── fixtures_test.go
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

## 五、单元测试

### 5.1 表驱动测试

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

### 5.2 嵌套表驱动

```go
func TestTaskService_Create(t *testing.T) {
    testCases := []struct {
        name        string
        input       CreateTaskInput
        setupMock   func(*MockTaskRepository)
        wantErr     bool
        errContains string
    }{
        {
            name: "成功创建任务",
            input: CreateTaskInput{Title: "Test Task", ProjectID: "proj_1"},
            setupMock: func(m *MockTaskRepository) {
                m.On("FindProjectByID", "proj_1").Return(&Project{ID: "proj_1"}, nil)
                m.On("Create", mock.Anything).Return(&Task{ID: "task_1"}, nil)
            },
            wantErr: false,
        },
        {
            name: "项目不存在",
            input: CreateTaskInput{Title: "Test", ProjectID: "nonexistent"},
            setupMock: func(m *MockTaskRepository) {
                m.On("FindProjectByID", "nonexistent").Return(nil, ErrNotFound)
            },
            wantErr:     true,
            errContains: "not found",
        },
        {
            name: "标题为空",
            input: CreateTaskInput{Title: "", ProjectID: "proj_1"},
            setupMock: func(m *MockTaskRepository) {},
            wantErr:     true,
            errContains: "title",
        },
    }

    for _, tc := range testCases {
        t.Run(tc.name, func(t *testing.T) {
            repo := NewMockTaskRepository(t)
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

## 六、Mock 生成

### 6.1 使用 gomock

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

### 6.2 Mock 使用示例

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

## 七、集成测试

### 7.1 Testcontainers

```go
package integration

import (
    "context"
    "testing"
    "fmt"
    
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
        postgres.WithInitScripts(),  // 可选：初始化脚本
    )
    if err != nil {
        t.Fatal(err)
    }
    defer func() {
        if err := container.Terminate(ctx); err != nil {
            t.Logf("failed to terminate container: %s", err)
        }
    }()

    // 获取连接字符串
    connStr, err := container.ConnectionString(ctx)
    if err != nil {
        t.Fatal(err)
    }

    // 创建 repository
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

### 7.2 数据库 Fixture

```go
// tests/integration/fixtures.go

package integration

import (
    "context"
    "fmt"
    "os"
    "testing"
    
    "github.com/testcontainers/testcontainers-go"
    "github.com/testcontainers/testcontainers-go/modules/postgres"
)

type TestDatabase struct {
    container  *postgres.PostgresContainer
    connection string
    t         *testing.T
}

func NewTestDatabase(t *testing.T) *TestDatabase {
    ctx := context.Background()
    
    container, err := postgres.Run(ctx,
        "postgres:16-alpine",
        postgres.WithDatabase("testdb"),
        postgres.WithUsername("test"),
        postgres.WithPassword("test"),
    )
    if err != nil {
        t.Fatalf("failed to start postgres: %v", err)
    }
    
    connStr, err := container.ConnectionString(ctx)
    if err != nil {
        t.Fatalf("failed to get connection string: %v", err)
    }
    
    return &TestDatabase{
        container:  container,
        connection: connStr,
        t:         t,
    }
}

func (td *TestDatabase) Connection() string {
    return td.connection
}

func (td *TestDatabase) Close() {
    if err := td.container.Terminate(context.Background()); err != nil {
        td.t.Logf("failed to terminate container: %s", err)
    }
}

func (td *TestDatabase) RunMigrations() {
    // 运行数据库迁移
    // sqlmigrate.Exec(td.connection, "migrations/")
}

// 在测试中使用
func TestWithDatabase(t *testing.T) {
    if testing.Short() {
        t.Skip("skipping integration test")
    }
    
    db := NewTestDatabase(t)
    defer db.Close()
    
    // 运行迁移
    db.RunMigrations()
    
    // 测试代码
    repo := NewTaskRepository(db.Connection())
    // ...
}
```

### 7.3 HTTP 集成测试

```go
package integration

import (
    "bytes"
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "testing"
    
    "github.com/go-playground/assert/v2"
)

func TestTaskAPI_Create(t *testing.T) {
    // 创建测试数据库
    db := NewTestDatabase(t)
    defer db.Close()
    db.RunMigrations()
    
    // 创建应用
    app := NewApp(db.Connection())
    
    // 创建 HTTP 请求
    body := map[string]interface{}{
        "project_id": "proj_001",
        "title":      "Test Task",
    }
    jsonBody, _ := json.Marshal(body)
    
    req := httptest.NewRequest(http.MethodPost, "/api/v1/tasks", bytes.NewBuffer(jsonBody))
    req.Header.Set("Content-Type", "application/json")
    
    // 执行请求
    resp := httptest.NewRecorder()
    app.ServeHTTP(resp, req)
    
    // 断言
    assert.Equal(t, http.StatusCreated, resp.Code)
    
    var response map[string]interface{}
    json.Unmarshal(resp.Body.Bytes(), &response)
    assert.NotEqual(t, "", response["id"])
}
```

## 八、E2E 测试

### 8.1 E2E 测试结构

```go
// tests/e2e/task_workflow_test.go

package e2e

import (
    "context"
    "fmt"
    "net/http"
    "testing"
    "time"
    
    "github.com/testcontainers/testcontainers-go"
    "github.com/testcontainers/testcontainers-go/modules/postgres"
    "github.com/testcontainers/testcontainers-go/modules/redis"
)

type E2EEnvironment struct {
    Postgres   *postgres.PostgresContainer
    Redis      *redis.RedisContainer
    AppBaseURL string
    HTTPClient *http.Client
}

func SetupE2E(t *testing.T) *E2EEnvironment {
    ctx := context.Background()
    
    // 启动 PostgreSQL
    pg, err := postgres.Run(ctx, "postgres:16-alpine",
        postgres.WithDatabase("testdb"),
        postgres.WithUsername("test"),
        postgres.WithPassword("test"),
    )
    if err != nil {
        t.Fatalf("failed to start postgres: %v", err)
    }
    
    // 启动 Redis
    rd, err := redis.Run(ctx, "redis:7-alpine")
    if err != nil {
        t.Fatalf("failed to start redis: %v", err)
    }
    
    // 启动应用（这里简化，实际可能需要编译二进制）
    appURL := "http://localhost:8080"
    
    return &E2EEnvironment{
        Postgres:   pg,
        Redis:      rd,
        AppBaseURL: appURL,
        HTTPClient: &http.Client{Timeout: 30 * time.Second},
    }
}

func (e *E2EEnvironment) Teardown() {
    ctx := context.Background()
    e.Postgres.Terminate(ctx)
    e.Redis.Terminate(ctx)
}

func (e *E2EEnvironment) DoRequest(method, path string, body interface{}) (*http.Response, error) {
    var reqBody *bytes.Buffer
    if body != nil {
        jsonBytes, _ := json.Marshal(body)
        reqBody = bytes.NewBuffer(jsonBytes)
    } else {
        reqBody = bytes.NewBuffer(nil)
    }
    
    req, err := http.NewRequest(method, e.AppBaseURL+path, reqBody)
    if err != nil {
        return nil, err
    }
    req.Header.Set("Content-Type", "application/json")
    
    return e.HTTPClient.Do(req)
}

func TestTaskWorkflow_E2E(t *testing.T) {
    if testing.Short() {
        t.Skip("skipping E2E test")
    }
    
    env := SetupE2E(t)
    defer env.Teardown()
    
    // 等待应用启动
    time.Sleep(2 * time.Second)
    
    t.Run("创建并查询任务", func(t *testing.T) {
        // 1. 创建任务
        createResp, err := env.DoRequest(http.MethodPost, "/api/v1/tasks", map[string]interface{}{
            "project_id":    "proj_001",
            "title":         "E2E 测试任务",
            "assigned_role": "DEVELOPER",
        })
        if err != nil {
            t.Fatalf("failed to create task: %v", err)
        }
        defer createResp.Body.Close()
        
        if createResp.StatusCode != http.StatusCreated {
            t.Fatalf("expected status 201, got %d", createResp.StatusCode)
        }
        
        // 解析响应
        var taskResp map[string]interface{}
        json.NewDecoder(createResp.Body).Decode(&taskResp)
        
        taskID := taskResp["id"].(string)
        
        // 2. 查询任务
        getResp, err := env.DoRequest(http.MethodGet, fmt.Sprintf("/api/v1/tasks/%s", taskID), nil)
        if err != nil {
            t.Fatalf("failed to get task: %v", err)
        }
        defer getResp.Body.Close()
        
        if getResp.StatusCode != http.StatusOK {
            t.Fatalf("expected status 200, got %d", getResp.StatusCode)
        }
    })
}
```

## 九、TDD 流程

### 9.1 完整的 TDD 循环

```
┌──────────────────────────────────────────────────────────────┐
│  1. RED: 写测试（跑 E2E Runtime）                            │
│     - 启动 Runtime: docker compose -f docker-compose.test.yml up │
│     - 写失败的测试                                            │
│     - 运行: go test ./tests/e2e/ -v                          │
│     - 确认测试失败                                            │
├──────────────────────────────────────────────────────────────┤
│  2. GREEN: 最小实现                                          │
│     - 实现最小代码让测试通过                                   │
│     - 运行: go test ./tests/e2e/ -v                          │
│     - 确认测试通过                                            │
├──────────────────────────────────────────────────────────────┤
│  3. REFACTOR: 重构                                           │
│     - 优化代码结构                                            │
│     - 运行: go test ./... -cover                              │
│     - 确认所有测试通过 + 覆盖率达标                            │
├──────────────────────────────────────────────────────────────┤
│  4. 提交                                                     │
│     - 代码合并前运行完整测试套件                               │
│     - docker compose down  # 停止 Runtime                     │
└──────────────────────────────────────────────────────────────┘
```

### 9.2 TDD 启动脚本

```bash
#!/bin/bash
# scripts/tdd.sh

set -e

echo "=== 启动测试 Runtime ==="
docker compose -f docker-compose.test.yml up -d

# 等待服务就绪
echo "=== 等待服务就绪 ==="
until docker compose -f docker-compose.test.yml exec -T postgres pg_isready -U test -d testdb; do
    echo "等待 postgres..."
    sleep 1
done

until docker compose -f docker-compose.test.yml exec -T redis redis-cli ping | grep -q PONG; do
    echo "等待 redis..."
    sleep 1
done

echo "=== Runtime 就绪，运行测试 ==="
go test ./... -v -short -count=1 "$@"

echo "=== 测试完成，停止 Runtime ==="
docker compose -f docker-compose.test.yml down
```

### 9.3 禁止事项

- **禁止跳过 Runtime 直接声称"TDD 完成"**
- **禁止只跑单元测试就交付**
- **禁止 E2E 测试只覆盖正常路径**
- **默认要求测试可在本地或 CI 重复运行；若依赖共享环境、沙箱或云资源，必须显式说明前置条件、替代方案和不可控风险**
- **禁止提交未通过竞态检测的代码**

## 十、覆盖率

### 10.1 覆盖率目标

| 层级 | 目标 | 说明 |
|------|------|------|
| Service 层 | 新项目可追求 80%+ | 存量项目优先覆盖触达业务逻辑与关键回归风险 |
| Repository 层 | 新项目可追求 70%+ | 存量项目优先补数据访问主路径与失败路径 |
| 整体 | 新项目可追求 60%+ | 老项目不强推统一阈值，重点是不倒退 |

### 10.2 运行覆盖率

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

## 十一、CI/CD 中的测试

### 11.1 GitHub Actions 示例

```yaml
# .github/workflows/test.yml

name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: testdb
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      
      redis:
        image: redis:7
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Go
        uses: actions/setup-go@v5
        with:
          go-version: '1.21'
          
      - name: Install dependencies
        run: |
          go mod download
          go install github.com/golang/mock/mockgen@latest
          mockgen -source=internal/modules/tasks/repository.go -destination=internal/modules/tasks/repository_mock.go -package=tasks
          
      - name: Run unit tests
        run: |
          go test -v -short -cover ./...
          
      - name: Run integration tests
        env:
          DATABASE_URL: postgres://test:test@localhost:5432/testdb?sslmode=disable
          REDIS_URL: redis://localhost:6379/0
        run: |
          go test -v -cover ./tests/integration/...
          
      - name: Run E2E tests
        env:
          DATABASE_URL: postgres://test:test@localhost:5432/testdb?sslmode=disable
          REDIS_URL: redis://localhost:6379/0
        run: |
          go test -v ./tests/e2e/...
```

## 十二、参考

- `rules/common/testing.md` - 通用测试规范
- `rules/golang/coding-style.md` - Go 编码规范
- `rules/common/ddd.md` - DDD 领域划分规范
- `skills/backender/golang/testing.md` - Go 测试高级模式
