# Go 后端开发 Skill

> AI 数字员工 - Go 后端服务开发工作流

## 何时使用

当你需要开发 Go 后端服务时使用此 Skill：

- 创建新的 Go 微服务
- 维护现有的 Go 系统
- 遵循企业 Go 规范进行开发

## 技术栈

| 组件       | 版本   | 说明         |
| ---------- | ------ | ------------ |
| Go         | 1.21+  | 主要版本     |
| Gin        | 1.9.x  | HTTP 框架    |
| GORM       | 1.25.x | ORM          |
| go-redis   | 9.x    | Redis 客户端 |
| Zap        | 1.26.x | 日志         |
| Viper      | 1.18.x | 配置管理     |
| golang-jwt | 5.x    | JWT 处理     |

> 上表为 **新项目默认组合**。存量 Go 服务若已使用 `chi`、`echo`、标准库 `net/http`、`sqlx`、`database/sql`、自研日志或配置基座，普通功能开发默认跟随现状，不强制换栈。
>
> 下文的 handler、repository 与数据库示例默认按 **Gin + GORM** 组合展开。若当前模块使用 `chi` / `net/http` / `sqlx` / `database/sql`，应保留现有入口和数据访问风格，只继承错误处理、`context`、测试和可观测性这些通用原则。

---

## 一、项目结构

### 标准目录结构

> 以下目录结构用于 **新服务模板**。存量项目若已有 `cmd/app`、`internal/app`、`pkg/common` 或其他历史布局，普通功能开发应优先沿用原结构。

```
my-service/
├── cmd/
│   └── server/
│       └── main.go              # 应用入口
├── internal/
│   ├── config/
│   │   └── config.go           # 配置管理
│   ├── handler/
│   │   ├── user.go             # HTTP 处理器
│   │   └── health.go           # 健康检查
│   ├── middleware/
│   │   ├── auth.go             # 认证中间件
│   │   ├── logging.go           # 日志中间件
│   │   ├── recovery.go          # 恢复中间件
│   │   └── ratelimit.go         # 限流中间件
│   ├── model/
│   │   ├── user.go             # 数据模型
│   │   └── errors.go            # 错误定义
│   ├── repository/
│   │   └── user_repo.go        # 数据访问层
│   ├── service/
│   │   └── user_service.go     # 业务逻辑
│   ├── dto/
│   │   ├── request/            # 请求 DTO
│   │   └── response/           # 响应 DTO
│   └── router/
│       └── router.go           # 路由定义
├── pkg/
│   ├── database/
│   │   └── postgres.go         # 数据库连接
│   ├── redis/
│   │   └── redis.go            # Redis 连接
│   ├── response/
│   │   └── response.go         # 统一响应
│   └── logger/
│       └── logger.go           # 日志封装
├── migrations/                  # 数据库迁移
├── config.yaml                  # 配置文件
├── go.mod
└── go.sum
```

### go.mod 依赖

```go
module my-service

go 1.21

require (
    github.com/gin-gonic/gin v1.9.1
    github.com/go-redis/redis/v9 v9.4.0
    github.com/golang-jwt/jwt/v5 v5.2.0
    github.com/spf13/viper v1.18.2
    go.uber.org/zap v1.26.0
    gorm.io/driver/postgres v1.5.4
    gorm.io/gorm v1.25.5
)
```

---

## 二、编码规范

### 2.1 命名规范

```go
// 结构体（PascalCase）
type User struct {
    ID        int64     `json:"id"`
    Username  string    `json:"username"`
    Email     string    `json:"email"`
    CreatedAt time.Time `json:"createdAt"`
}

// 接口（PascalCase，以 er 结尾）
type UserService interface {
    GetByID(ctx context.Context, id int64) (*User, error)
    Create(ctx context.Context, req *CreateUserRequest) (*User, error)
}

// 错误变量（sentinel errors）
var (
    ErrUserNotFound     = errors.New("user not found")
    ErrUserAlreadyExist = errors.New("user already exists")
)

// 常量（PascalCase 或 UPPER_SNAKE_CASE）
const MaxPageSize = 100
```

### 2.2 错误处理

**必须使用错误包装，禁止裸 return。**

```go
// 自定义错误类型
type AppError struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Cause   error  `json:"-"`
}

func (e *AppError) Error() string {
    return e.Message
}

func (e *AppError) Unwrap() error {
    return e.Cause
}

// 错误工厂函数
func NewNotFoundError(entity string, id interface{}) *AppError {
    return &AppError{
        Code:    404,
        Message: fmt.Sprintf("%s not found: %v", entity, id),
    }
}

func NewBadRequestError(message string) *AppError {
    return &AppError{
        Code:    400,
        Message: message,
    }
}

// 服务层错误处理
func (s *UserService) GetByID(ctx context.Context, id int64) (*User, error) {
    user, err := s.userRepo.FindByID(ctx, id)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            return nil, NewNotFoundError("user", id)
        }
        return nil, fmt.Errorf("UserService.GetByID: %w", err)
    }
    return user, nil
}
```

### 2.3 Context 传递

**所有跨边界、可能阻塞或需要传递取消信号的函数应传递 `context.Context` 作为第一个参数。** 纯计算函数、简单格式化工具和不涉及 I/O 的 helper 不必机械携带 `context`。

```go
func (h *UserHandler) GetUser(c *gin.Context) {
    ctx := c.Request.Context()

    // 对外部 I/O 设置超时
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()

    user, err := h.userService.GetUser(ctx, id)
    if err != nil {
        handleError(c, err)
        return
    }
    response.Success(c, user)
}

// Repository 层
func (r *userRepository) FindByID(ctx context.Context, id int64) (*User, error) {
    var user User
    result := r.db.WithContext(ctx).First(&user, id)
    if result.Error != nil {
        return nil, result.Error
    }
    return &user, nil
}
```

---

## 三、Repository 模式

### 定义接口

```go
// 定义接口（便于测试 mock）
type UserRepository interface {
    FindByID(ctx context.Context, id int64) (*User, error)
    FindByEmail(ctx context.Context, email string) (*User, error)
    Create(ctx context.Context, user *User) error
    Update(ctx context.Context, user *User) error
    Delete(ctx context.Context, id int64) error
    List(ctx context.Context, page, size int) ([]*User, int64, error)
}

// 以下以 GORM 为例；若项目使用 sqlx 或 database/sql，请沿用现有访问层约定。
type userRepository struct {
    db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
    return &userRepository{db: db}
}

func (r *userRepository) FindByID(ctx context.Context, id int64) (*User, error) {
    var user User
    if err := r.db.WithContext(ctx).First(&user, id).Error; err != nil {
        return nil, err
    }
    return &user, nil
}

func (r *userRepository) Create(ctx context.Context, user *User) error {
    return r.db.WithContext(ctx).Create(user).Error
}

func (r *userRepository) Update(ctx context.Context, user *User) error {
    return r.db.WithContext(ctx).Save(user).Error
}

func (r *userRepository) Delete(ctx context.Context, id int64) error {
    return r.db.WithContext(ctx).Delete(&User{}, id).Error
}

func (r *userRepository) List(ctx context.Context, page, size int) ([]*User, int64, error) {
    var users []*User
    var total int64

    offset := (page - 1) * size

    if err := r.db.WithContext(ctx).Model(&User{}).Count(&total).Error; err != nil {
        return nil, 0, err
    }

    if err := r.db.WithContext(ctx).Offset(offset).Limit(size).Order("id DESC").Find(&users).Error; err != nil {
        return nil, 0, err
    }

    return users, total, nil
}
```

---

## 四、Service 层

```go
type UserService struct {
    repo   UserRepository
    logger *zap.Logger
    cache  *redis.Client
}

func NewUserService(repo UserRepository, logger *zap.Logger, cache *redis.Client) *UserService {
    return &UserService{
        repo:   repo,
        logger: logger,
        cache:  cache,
    }
}

func (s *UserService) GetUser(ctx context.Context, id int64) (*UserResponse, error) {
    // 1. 先查缓存
    cacheKey := fmt.Sprintf("user:%d", id)
    cached, err := s.cache.Get(ctx, cacheKey).Result()
    if err == nil {
        var user UserResponse
        if json.Unmarshal([]byte(cached), &user) == nil {
            return &user, nil
        }
    }

    // 2. 缓存未命中，查数据库
    user, err := s.repo.FindByID(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("get user: %w", err)
    }

    // 3. 回填缓存
    resp := &UserResponse{
        ID:       user.ID,
        Username: user.Username,
        Email:    user.Email,
    }
    if data, err := json.Marshal(resp); err == nil {
        s.cache.Set(ctx, cacheKey, data, 10*time.Minute)
    }

    return resp, nil
}

func (s *UserService) CreateUser(ctx context.Context, req *CreateUserRequest) (*UserResponse, error) {
    // 检查重复
    existing, err := s.repo.FindByEmail(ctx, req.Email)
    if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
        return nil, fmt.Errorf("check user: %w", err)
    }
    if existing != nil {
        return nil, NewBadRequestError("user already exists")
    }

    // 创建用户
    user := &User{
        Username: req.Username,
        Email:    req.Email,
    }
    if err := s.repo.Create(ctx, user); err != nil {
        return nil, fmt.Errorf("create user: %w", err)
    }

    return &UserResponse{
        ID:       user.ID,
        Username: user.Username,
        Email:    user.Email,
    }, nil
}
```

---

## 五、API 开发

### 5.1 Handler

```go
type UserHandler struct {
    service *UserService
}

func NewUserHandler(service *UserService) *UserHandler {
    return &UserHandler{service: service}
}

func (h *UserHandler) RegisterRoutes(rg *gin.RouterGroup) {
    users := rg.Group("/users")
    {
        users.GET("", h.ListUsers)
        users.GET("/:id", h.GetUser)
        users.POST("", h.CreateUser)
        users.PUT("/:id", h.UpdateUser)
        users.DELETE("/:id", h.DeleteUser)
    }
}

func (h *UserHandler) GetUser(c *gin.Context) {
    ctx := c.Request.Context()
    id, err := strconv.ParseInt(c.Param("id"), 10, 64)
    if err != nil {
        response.BadRequest(c, "invalid id")
        return
    }

    resp, err := h.service.GetUser(ctx, id)
    if err != nil {
        h.handleError(c, err)
        return
    }

    response.Success(c, resp)
}

func (h *UserHandler) CreateUser(c *gin.Context) {
    ctx := c.Request.Context()

    var req CreateUserRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        response.BadRequest(c, "invalid request")
        return
    }

    resp, err := h.service.CreateUser(ctx, &req)
    if err != nil {
        h.handleError(c, err)
        return
    }

    response.Created(c, resp)
}

func (h *UserHandler) handleError(c *gin.Context, err error) {
    var appErr *AppError
    if errors.As(err, &appErr) {
        response.Error(c, appErr.Code, appErr.Message)
        return
    }
    response.InternalError(c, "internal error")
}
```

### 5.2 统一响应

```go
package response

type Response struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

type PageResponse struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data"`
    Total   int64       `json:"total"`
    Page    int         `json:"page"`
    Size    int         `json:"size"`
}

func Success(c *gin.Context, data interface{}) {
    c.JSON(http.StatusOK, Response{Code: 0, Message: "success", Data: data})
}

func Created(c *gin.Context, data interface{}) {
    c.JSON(http.StatusCreated, Response{Code: 0, Message: "created", Data: data})
}

func BadRequest(c *gin.Context, message string) {
    c.JSON(http.StatusBadRequest, Response{Code: 400, Message: message})
}

func NotFound(c *gin.Context, message string) {
    c.JSON(http.StatusNotFound, Response{Code: 404, Message: message})
}

func InternalError(c *gin.Context, message string) {
    c.JSON(http.StatusInternalServerError, Response{Code: 500, Message: message})
}

func Error(c *gin.Context, code int, message string) {
    c.JSON(code, Response{Code: code, Message: message})
}

func Page(c *gin.Context, data interface{}, total int64, page, size int) {
    c.JSON(http.StatusOK, PageResponse{
        Code:    0,
        Message: "success",
        Data:    data,
        Total:   total,
        Page:    page,
        Size:    size,
    })
}
```

---

## 六、中间件

### 6.1 日志中间件

```go
func Logging(logger *zap.Logger) gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        path := c.Request.URL.Path
        query := c.Request.URL.RawQuery

        c.Next()

        logger.Info("request",
            zap.String("method", c.Request.Method),
            zap.String("path", path),
            zap.String("query", query),
            zap.Int("status", c.Writer.Status()),
            zap.Duration("latency", time.Since(start)),
            zap.String("client_ip", c.ClientIP()),
        )
    }
}
```

### 6.2 认证中间件

```go
func Auth(jwtSecret string) gin.HandlerFunc {
    return func(c *gin.Context) {
        token := c.GetHeader("Authorization")
        if token == "" {
            response.Unauthorized(c, "missing token")
            c.Abort()
            return
        }

        // Bearer token
        if len(token) > 7 && token[:7] == "Bearer " {
            token = token[7:]
        }

        claims, err := parseToken(token, jwtSecret)
        if err != nil {
            response.Unauthorized(c, "invalid token")
            c.Abort()
            return
        }

        c.Set("user_id", claims.UserID)
        c.Next()
    }
}

type Claims struct {
    UserID int64 `json:"user_id"`
    jwt.RegisteredClaims
}
```

### 6.3 限流中间件

```go
func RateLimit(redisClient *redis.Client, rate int, window time.Duration) gin.HandlerFunc {
    return func(c *gin.Context) {
        key := fmt.Sprintf("ratelimit:%s:%s", c.ClientIP(), c.FullPath())

        count, err := redisClient.Incr(c.Request.Context(), key).Result()
        if err != nil {
            c.Next()
            return
        }

        if count == 1 {
            redisClient.Expire(c.Request.Context(), key, window)
        }

        if count > int64(rate) {
            response.TooManyRequests(c, "rate limit exceeded")
            c.Abort()
            return
        }

        c.Next()
    }
}
```

---

## 七、数据库连接

### 7.1 PostgreSQL 连接

```go
func NewPostgresDB(dsn string) (*gorm.DB, error) {
    db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
    if err != nil {
        return nil, fmt.Errorf("open db: %w", err)
    }

    sqlDB, err := db.DB()
    if err != nil {
        return nil, fmt.Errorf("get sql.DB: %w", err)
    }

    // 连接池配置
    sqlDB.SetMaxOpenConns(25)
    sqlDB.SetMaxIdleConns(10)
    sqlDB.SetConnMaxLifetime(5 * time.Minute)

    return db, nil
}
```

### 7.2 Redis 连接

```go
func NewRedisClient(addr, password string, db int) (*redis.Client, error) {
    client := redis.NewClient(&redis.Options{
        Addr:         addr,
        Password:     password,
        DB:           db,
        PoolSize:     64,
        MinIdleConns: 24,
        DialTimeout:  5 * time.Second,
        ReadTimeout:  3 * time.Second,
        WriteTimeout:  3 * time.Second,
    })

    ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
    defer cancel()

    if err := client.Ping(ctx).Err(); err != nil {
        return nil, fmt.Errorf("ping redis: %w", err)
    }

    return client, nil
}
```

---

## 八、配置管理

### config.yaml

```yaml
app:
  name: my-service
  env: product

database:
  dsn: "host=localhost user=postgres password=123456 dbname=mydb port=5432 sslmode=disable"

redis:
  addr: "127.0.0.1:6379"
  password: ""
  db: 0

jwt:
  secret: "${JWT_SECRET}"
  expire: 24h

server:
  port: 8080
  read_timeout: 60s
  write_timeout: 60s
```

### config.go

```go
type Config struct {
    App      AppConfig      `mapstructure:"app"`
    Database DatabaseConfig `mapstructure:"database"`
    Redis    RedisConfig    `mapstructure:"redis"`
    JWT      JWTConfig      `mapstructure:"jwt"`
    Server   ServerConfig   `mapstructure:"server"`
}

func LoadConfig(path string) (*Config, error) {
    viper.SetConfigFile(path)
    viper.AutomaticEnv()

    if err := viper.ReadInConfig(); err != nil {
        return nil, err
    }

    var cfg Config
    if err := viper.Unmarshal(&cfg); err != nil {
        return nil, err
    }

    return &cfg, nil
}
```

---

## 九、测试规范

### 表驱动测试

```go
func TestUserService_CreateUser(t *testing.T) {
    tests := []struct {
        name    string
        req     *CreateUserRequest
        wantErr bool
        errType error
    }{
        {
            name: "正常创建",
            req: &CreateUserRequest{
                Username: "test",
                Email:    "test@example.com",
            },
            wantErr: false,
        },
        {
            name: "邮箱重复",
            req: &CreateUserRequest{
                Username: "test",
                Email:    "existing@example.com",
            },
            wantErr: true,
        },
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            repo := &mockUserRepository{}
            svc := NewUserService(repo, zap.NewNop(), nil)

            _, err := svc.CreateUser(context.Background(), tt.req)
            if (err != nil) != tt.wantErr {
                t.Errorf("CreateUser() error = %v, wantErr %v", err, tt.wantErr)
            }
        })
    }
}
```

### 竞态检测

```bash
go test -race ./...
```

---

## 十、检查清单

| 检查项          | 说明                | 状态 |
| --------------- | ------------------- | ---- |
| go mod tidy     | 依赖必须干净        | ⬜   |
| go vet          | 无警告              | ⬜   |
| golangci-lint   | 通过所有检查        | ⬜   |
| 错误包装        | 禁止裸 return       | ⬜   |
| Context         | 跨边界 / 阻塞调用传递 ctx；纯函数可不传 | ⬜   |
| Repository 接口 | 便于测试 mock       | ⬜   |
| 日志            | 使用 Zap 结构化日志 | ⬜   |

---

## 规范参考

- `skills/backender/golang/gin/SKILL.md` - Gin 框架深入
- `skills/backender/golang/grpc.md` - gRPC 开发
- `skills/backender/golang/alerting.md` - 监控告警
- `skills/backender/golang/project-structure.md` - 项目结构规范
- `skills/backender/database-postgres.md` - PostgreSQL 共享规范
- `skills/backender/golang/database.md` - Go PostgreSQL 接入与迁移
- `rules/golang/coding-style.md` - Go 编码规范
- `rules/golang/testing.md` - 测试规范
- `rules/golang/security.md` - 安全规范
