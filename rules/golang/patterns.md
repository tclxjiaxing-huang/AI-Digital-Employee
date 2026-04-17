# Go 模式

> 本文件继承 [../common/patterns.md](../common/patterns.md)，包含 Go 常见设计模式。项目结构与 API 示例默认按 `net/http` / Gin 风格展开；若项目已有 `chi`、`echo` 或其他布局，普通功能开发应沿用现状。

## 项目结构

> 以下结构示例更适合作为 **新项目 / 新模块模板**；存量项目优先沿用现有目录布局。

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

## 函数式选项

用于具有许多可选参数的配置结构：

```go
type Option func(*Server)

func WithPort(port int) Option {
    return func(s *Server) { s.port = port }
}

func WithTLS(cert, key string) Option {
    return func(s *Server) { s.cert = cert; s.key = key }
}

func NewServer(opts ...Option) *Server {
    s := &Server{port: 8080}
    for _, opt := range opts {
        opt(s)
    }
    return s
}

// 使用
srv := NewServer(WithPort(9090), WithTLS("cert.pem", "key.pem"))
```

## 小接口

在使用处定义接口，而非实现处：

```go
// 定义在需要处
func process(r io.Reader) error {
    // ...
}

// 实现只需实现必要的接口
type LogReader struct { /* ... */ }
func (l *LogReader) Read(p []byte) (n int, err error) { /* ... */ }
```

## 依赖注入

使用构造函数注入依赖：

```go
func NewUserService(repo UserRepository, logger Logger) *UserService {
    return &UserService{repo: repo, logger: logger}
}
```

## Result 类型模式

模拟其他语言的错误处理方式：

```go
type Result[T any] struct {
    Value T
    Err   error
}

func (r Result[T]) Ok() (T, error) {
    return r.Value, r.Err
}
```

## 参考

参见 skill: `golang-patterns` 获取全面的 Go 模式，包括并发、错误处理和包组织。

## API 设计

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

func Success(c *gin.Context, data interface{}) {
    c.JSON(http.StatusOK, Response{Code: 0, Message: "success", Data: data})
}

func Fail(c *gin.Context, httpCode int, message string) {
    c.JSON(httpCode, Response{Code: -1, Message: message})
}
```

## Redis 使用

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
