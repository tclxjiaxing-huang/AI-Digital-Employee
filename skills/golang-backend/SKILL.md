# Go 后端开发 Skill

> AI 数字员工 - Go 后端服务开发工作流

## 何时使用

当你需要开发 Go 后端服务时使用此 Skill：
- 创建新的 Go 微服务
- 维护现有的 Go 系统
- 遵循企业 Go 规范进行开发

## 技术栈

- **Go 1.21+**
- **Gin** - HTTP 框架
- **GORM** / **sqlx** - ORM
- **PostgreSQL** - 主数据库
- **Redis** - 缓存
- **gRPC** - 远程过程调用

## 开发工作流

### 1. 项目结构

```
my-service/
├── cmd/
│   └── server/
│       └── main.go           # 应用入口
├── internal/
│   ├── config/
│   │   └── config.go         # 配置
│   ├── handler/
│   │   ├── user.go           # HTTP 处理器
│   │   └── health.go          # 健康检查
│   ├── middleware/
│   │   ├── auth.go           # 认证中间件
│   │   ├── logging.go        # 日志中间件
│   │   └── recovery.go       # 恢复中间件
│   ├── model/
│   │   ├── user.go           # 数据模型
│   │   └── errors.go         # 错误定义
│   ├── repository/
│   │   └── user_repo.go      # 数据访问层
│   ├── service/
│   │   └── user_service.go   # 业务逻辑
│   └── router/
│       └── router.go          # 路由定义
├── pkg/
│   ├── database/
│   │   └── postgres.go       # 数据库连接
│   └── response/
│       └── response.go        # 统一响应
├── go.mod
└── go.sum
```

### 2. 编码规范

#### 2.1 错误处理

```go
// 定义错误类型
type NotFoundError struct {
    Entity string
    ID     any
}

func (e *NotFoundError) Error() string {
    return fmt.Sprintf("%s not found: %v", e.Entity, e.ID)
}

// 使用错误包装
func (s *UserService) GetByID(ctx context.Context, id string) (*User, error) {
    user, err := s.repo.FindByID(ctx, id)
    if err != nil {
        if errors.Is(err, sql.ErrNoRows) {
            return nil, &NotFoundError{Entity: "user", ID: id}
        }
        return nil, fmt.Errorf("get user: %w", err)
    }
    return user, nil
}
```

#### 2.2 Repository 模式

```go
// 定义接口
type UserRepository interface {
    FindByID(ctx context.Context, id string) (*User, error)
    FindByEmail(ctx context.Context, email string) (*User, error)
    Save(ctx context.Context, user *User) error
    Delete(ctx context.Context, id string) error
}

// 实现
type postgresUserRepository struct {
    db *sql.DB
}

func (r *postgresUserRepository) FindByID(ctx context.Context, id string) (*User, error) {
    query := `SELECT id, email, name, created_at FROM users WHERE id = $1`
    user := &User{}
    err := r.db.QueryRowContext(ctx, query, id).Scan(
        &user.ID, &user.Email, &user.Name, &user.CreatedAt,
    )
    if err != nil {
        return nil, err
    }
    return user, nil
}
```

#### 2.3 Service 层

```go
type UserService struct {
    repo   UserRepository
    logger Logger
}

func NewUserService(repo UserRepository, logger Logger) *UserService {
    return &UserService{repo: repo, logger: logger}
}

func (s *UserService) GetUser(ctx context.Context, id string) (*UserResponse, error) {
    user, err := s.repo.FindByID(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("get user: %w", err)
    }
    return &UserResponse{
        ID:    user.ID,
        Email: user.Email,
        Name:  user.Name,
    }, nil
}
```

### 3. API 开发

#### 3.1 Handler

```go
type UserHandler struct {
    service *UserService
}

func (h *UserHandler) GetUser(c *gin.Context) {
    id := c.Param("id")

    ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
    defer cancel()

    user, err := h.service.GetUser(ctx, id)
    if err != nil {
        if _, ok := err.(*NotFoundError); ok {
            response.Error(c, 404, "用户不存在")
            return
        }
        s.logger.Error("get user failed", "error", err)
        response.Error(c, 500, "内部错误")
        return
    }

    response.Success(c, user)
}

func (h *UserHandler) CreateUser(c *gin.Context) {
    var req CreateUserRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        response.Error(c, 400, "请求参数错误")
        return
    }

    ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
    defer cancel()

    user, err := h.service.CreateUser(ctx, &req)
    if err != nil {
        s.logger.Error("create user failed", "error", err)
        response.Error(c, 500, "创建失败")
        return
    }

    response.Success(c, user, 201)
}
```

#### 3.2 统一响应

```go
package response

type Response struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

func Success(c *gin.Context, data interface{}, statusCode ...int) {
    code := 200
    if len(statusCode) > 0 {
        code = statusCode[0]
    }
    c.JSON(code, Response{Code: 0, Message: "success", Data: data})
}

func Error(c *gin.Context, code int, message string) {
    c.JSON(code, Response{Code: code, Message: message})
}
```

### 4. 中间件

#### 4.1 日志中间件

```go
func Logging(logger Logger) gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        path := c.Request.URL.Path

        c.Next()

        logger.Info("request",
            "method", c.Request.Method,
            "path", path,
            "status", c.Writer.Status(),
            "latency", time.Since(start),
        )
    }
}
```

#### 4.2 认证中间件

```go
func Auth(authService AuthService) gin.HandlerFunc {
    return func(c *gin.Context) {
        token := c.GetHeader("Authorization")
        if token == "" {
            response.Error(c, 401, "未授权")
            c.Abort()
            return
        }

        claims, err := authService.ValidateToken(token)
        if err != nil {
            response.Error(c, 401, "token无效")
            c.Abort()
            return
        }

        c.Set("user_id", claims.UserID)
        c.Next()
    }
}
```

### 5. 数据库连接

```go
func NewPostgresDB(cfg *Config) (*sql.DB, error) {
    db, err := sql.Open("postgres", cfg.DSN)
    if err != nil {
        return nil, fmt.Errorf("open db: %w", err)
    }

    db.SetMaxOpenConns(25)
    db.SetMaxIdleConns(5)
    db.SetConnMaxLifetime(5 * time.Minute)

    ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
    defer cancel()

    if err := db.PingContext(ctx); err != nil {
        return nil, fmt.Errorf("ping db: %w", err)
    }

    return db, nil
}
```

### 6. 测试

```go
func TestUserService_GetUser(t *testing.T) {
    // 表驱动测试
    tests := []struct {
        name    string
        id      string
        want    *UserResponse
        wantErr bool
    }{
        {
            name:    "正常获取",
            id:      "123",
            want:    &UserResponse{ID: "123", Email: "test@example.com"},
            wantErr: false,
        },
        {
            name:    "用户不存在",
            id:      "999",
            want:    nil,
            wantErr: true,
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            repo := &mockUserRepository{}
            svc := NewUserService(repo, &mockLogger{})
            got, err := svc.GetUser(context.Background(), tt.id)
            if (err != nil) != tt.wantErr {
                t.Errorf("GetUser() error = %v, wantErr %v", err, tt.wantErr)
                return
            }
            if !reflect.DeepEqual(got, tt.want) {
                t.Errorf("GetUser() = %v, want %v", got, tt.want)
            }
        })
    }
}
```

### 7. Context 超时

```go
func fetchUserData(ctx context.Context, userID string) (*UserData, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()

    // 在 ctx 中传递超时
    return userClient.Get(ctx, userID)
}
```

## 规范参考

- `rules/golang/coding-style.md` - Go 编码规范
- `rules/golang/testing.md` - 测试规范
- `rules/golang/patterns.md` - 设计模式
- `rules/golang/security.md` - 安全规范
