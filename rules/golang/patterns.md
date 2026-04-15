# Go 模式

> 本文件继承 [common/patterns.md](../common/patterns.md)，包含 Go 特定内容。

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
