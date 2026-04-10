# Gin Framework Patterns

Gin 框架的 Go 后端开发模式，包括路由、中间件、绑定验证、响应处理。

## 何时使用

- 构建 Gin HTTP API
- 定义路由和路由组
- 添加中间件（认证、日志、CORS）
- 参数绑定和验证
- 错误处理和响应封装

## 项目结构

```
cmd/server/
├── main.go
internal/
├── config/          # 配置
├── handler/         # HTTP 处理器
├── middleware/      # 中间件
├── service/         # 业务逻辑
├── repository/      # 数据访问
├── model/          # 数据模型
└── dto/            # 数据传输对象
```

## 路由定义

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

## 中间件

```go
// 认证中间件
func AuthMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        token := c.GetHeader("Authorization")
        if token == "" {
            c.AbortWithStatusJSON(401, gin.H{"error": "Unauthorized"})
            return
        }
        // 验证 token...
        c.Next()
    }
}

// 日志中间件
func LoggingMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        c.Next()
        duration := time.Since(start)
        log.Info("request", zap.Duration("duration", duration))
    }
}
```

## 参数绑定

```go
type CreateUserRequest struct {
    Username string `json:"username" binding:"required,min=3,max=50"`
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required,min=6"`
}

func (h *UserHandler) CreateUser(c *gin.Context) {
    var req CreateUserRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        response.Fail(c, http.StatusBadRequest, "参数错误")
        return
    }
    // 处理请求...
}
```

## 统一响应

```go
type Response struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

func Success(c *gin.Context, data interface{}) {
    c.JSON(http.StatusOK, Response{Code: 0, Message: "success", Data: data})
}

func Fail(c *gin.Context, httpCode int, message string) {
    c.JSON(httpCode, Response{Code: -1, Message: message})
}
```

## Context 传递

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
```

## 错误处理

```go
func handleError(c *gin.Context, err error) {
    switch {
    case errors.Is(err, ErrUserNotFound):
        c.JSON(http.StatusNotFound, Response{Code: 404, Message: "用户不存在"})
    case errors.Is(err, ErrInvalidPassword):
        c.JSON(http.StatusUnauthorized, Response{Code: 401, Message: "密码错误"})
    default:
        c.JSON(http.StatusInternalServerError, Response{Code: 500, Message: "系统错误"})
    }
}
```
