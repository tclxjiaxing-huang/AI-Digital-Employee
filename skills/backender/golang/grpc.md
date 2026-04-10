# Go gRPC 开发模式

Go gRPC 服务开发模式和最佳实践。

## 何时使用

- 构建高性能 RPC 服务
- 微服务间通信
- 需要双向流式传输
- 跨语言服务调用

## 项目结构

```
project-name/
├── cmd/server/main.go
├── api/
│   └── v1/
│       └── user.proto
├── internal/
│   ├── config/
│   ├── handler/
│   ├── service/
│   └── repository/
├── pkg/
│   ├── response/
│   └── logger/
├── proto/
│   └── user/
│       ├── user.pb.go
│       └── user_grpc.pb.go
└── go.mod
```

## Proto 定义

```protobuf
syntax = "proto3";

package user.v1;

option go_package = "github.com/company/project/api/user/v1;userv1";

service UserService {
  rpc GetUser(GetUserRequest) returns (GetUserResponse);
  rpc CreateUser(CreateUserRequest) returns (CreateUserResponse);
  rpc ListUsers(ListUsersRequest) returns (ListUsersResponse);
  rpc StreamUsers(StreamUsersRequest) returns (stream StreamUsersResponse);
}

message GetUserRequest {
  int64 id = 1;
}

message GetUserResponse {
  int64 id = 1;
  string username = 2;
  string email = 3;
}
```

## 服务实现

```go
type UserHandler struct {
    userv1.UnimplementedUserServiceServer
    service UserService
}

func (h *UserHandler) GetUser(ctx context.Context, req *userv1.GetUserRequest) (*userv1.GetUserResponse, error) {
    user, err := h.service.GetByID(ctx, req.Id)
    if err != nil {
        if errors.Is(err, ErrUserNotFound) {
            return nil, status.Errorf(codes.NotFound, "用户不存在")
        }
        return nil, status.Errorf(codes.Internal, "内部错误")
    }

    return &userv1.GetUserResponse{
        Id:       user.ID,
        Username: user.Username,
        Email:    user.Email,
    }, nil
}

func (h *UserHandler) ListUsers(req *userv1.ListUsersRequest, stream userv1.UserService_ListUsersServer) error {
    users, err := h.service.List(ctx)
    if err != nil {
        return status.Errorf(codes.Internal, "内部错误")
    }

    for _, user := range users {
        resp := &userv1.GetUserResponse{
            Id:       user.ID,
            Username: user.Username,
            Email:    user.Email,
        }
        if err := stream.Send(resp); err != nil {
            return err
        }
    }
    return nil
}
```

## 拦截器

```go
func LoggingInterceptor(ctx context.Context, req interface{}, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (interface{}, error) {
    log.Info("gRPC call", zap.String("method", info.FullMethod))
    
    resp, err := handler(ctx, req)
    
    if err != nil {
        log.Error("gRPC error", zap.Error(err))
    }
    
    return resp, err
}

func AuthInterceptor(ctx context.Context, req interface{}, info *grpc.UnaryServerInfo, handler grpc.UnaryHandler) (interface{}, error) {
    md, ok := metadata.FromIncomingContext(ctx)
    if !ok {
        return nil, status.Errorf(codes.Unauthenticated, "缺少认证信息")
    }
    
    token := md.Get("authorization")
    if len(token) == 0 {
        return nil, status.Errorf(codes.Unauthenticated, "无效 token")
    }
    
    return handler(ctx, req)
}
```

## 客户端

```go
conn, err := grpc.Dial(address, grpc.WithTransportCredentials(insecure.NewCredentials()))
if err != nil {
    log.Fatal(err)
}
defer conn.Close()

client := userv1.NewUserServiceClient(conn)

resp, err := client.GetUser(ctx, &userv1.GetUserRequest{Id: 123})
if err != nil {
    log.Fatal(err)
}

log.Info("user", zap.Int64("id", resp.Id), zap.String("name", resp.Username))
```

## 错误处理

```go
import "google.golang.org/grpc/codes"
import "google.golang.org/grpc/status"

func (h *UserHandler) CreateUser(ctx context.Context, req *userv1.CreateUserRequest) (*userv1.CreateUserResponse, error) {
    if req.Username == "" {
        return nil, status.Error(codes.InvalidArgument, "用户名不能为空")
    }
    
    user, err := h.service.Create(ctx, req.Username, req.Email)
    if err != nil {
        if errors.Is(err, ErrUserAlreadyExists) {
            return nil, status.Error(codes.AlreadyExists, "用户已存在")
        }
        return nil, status.Error(codes.Internal, "内部错误")
    }
    
    return &userv1.CreateUserResponse{
        Id:       user.ID,
        Username: user.Username,
    }, nil
}
```

## 健康检查

```go
func (h *HealthHandler) Check(ctx context.Context, req *grpc_health_v1.HealthCheckRequest) (*grpc_health_v1.HealthCheckResponse, error) {
    return &grpc_health_v1.HealthCheckResponse{
        Status: grpc_health_v1.HealthCheckResponse_SERVING,
    }, nil
}
```