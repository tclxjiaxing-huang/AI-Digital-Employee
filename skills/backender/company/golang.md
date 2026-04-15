# 公司 Go 后端规范

适用于 Go 1.21+ 技术栈的企业级后端开发标准。

## 一、技术选型

### 核心框架

| 组件 | 版本 | 说明 |
|------|------|------|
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

## 二、项目结构

```
project-name/
├── cmd/server/main.go              # 应用入口
├── internal/
│   ├── config/
│   ├── handler/
│   ├── middleware/
│   ├── model/
│   ├── repository/
│   ├── service/
│   └── dto/request/
│       └── response/
├── pkg/
│   ├── response/
│   ├── errors/
│   └── logger/
├── migrations/
├── config.yaml
└── go.mod
```

## 三、编码规范

### 命名规范

```go
// 结构体（PascalCase）
type User struct {
    ID        int64     `json:"id"`
    Username  string    `json:"username"`
    Email     string    `json:"email"`
    CreatedAt time.Time `json:"createdAt"`
}

// 接口（PascalCase）
type UserService interface {
    GetByID(ctx context.Context, id int64) (*User, error)
    Create(ctx context.Context, req *CreateUserRequest) (*User, error)
}

// 错误变量
var (
    ErrUserNotFound     = errors.New("user not found")
    ErrUserAlreadyExist = errors.New("user already exists")
)
```

### 错误处理

```go
func (s *UserService) GetByID(ctx context.Context, id int64) (*User, error) {
    user, err := s.userRepo.FindByID(ctx, id)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            return nil, ErrUserNotFound
        }
        return nil, fmt.Errorf("UserService.GetByID: %w", err)
    }
    return user, nil
}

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
```

### Context 传递

```go
func (h *UserHandler) GetUser(c *gin.Context) {
    ctx := c.Request.Context()
    user, err := h.userService.GetByID(ctx, id)
    if err != nil {
        handleError(c, err)
        return
    }
    response.Success(c, user)
}

func (s *UserService) GetByID(ctx context.Context, id int64) (*User, error) {
    return s.userRepo.FindByID(ctx, id)
}
```

## 四、日志规范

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

## 五、API 设计

### 路由定义

```go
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
```

### 统一响应格式

```go
type Response struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

type PageResponse struct {
    Code       int         `json:"code"`
    Data       interface{} `json:"data"`
    Page       int         `json:"page"`
    PageSize   int         `json:"page_size"`
    Total      int64       `json:"total"`
    TotalPages int         `json:"total_pages"`
}

func Success(c *gin.Context, data interface{}) {
    c.JSON(http.StatusOK, Response{Code: 0, Message: "success", Data: data})
}

func Fail(c *gin.Context, httpCode int, message string) {
    c.JSON(httpCode, Response{Code: -1, Message: message})
}
```

## 六、Redis 使用

```go
type UserCache struct {
    client *redis.Client
    prefix string
}

func (c *UserCache) Get(ctx context.Context, userID int64) (*User, error) {
    key := fmt.Sprintf("%s%d", c.prefix, userID)
    data, err := c.client.Get(ctx, key).Bytes()
    if err != nil {
        if err == redis.Nil {
            return nil, nil
        }
        return nil, err
    }
    var user User
    if err := json.Unmarshal(data, &user); err != nil {
        return nil, err
    }
    return &user, nil
}
```
