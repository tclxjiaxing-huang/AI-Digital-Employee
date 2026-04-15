# API 设计规范

> RESTful API 设计标准和技术规范

## 版本信息

- **版本**: 1.0.0
- **生效日期**: 2024-01-01

## 一、RESTful 设计原则

### 1.1 资源命名

```
标准格式：/api/{version}/{resource}/{id}/{sub-resource}

示例：
GET    /api/v1/users              # 获取用户列表
GET    /api/v1/users/{id}        # 获取单个用户
POST   /api/v1/users              # 创建用户
PUT    /api/v1/users/{id}        # 完整更新用户
PATCH  /api/v1/users/{id}        # 部分更新用户
DELETE /api/v1/users/{id}        # 删除用户
```

### 1.2 HTTP 方法使用

| 方法 | 用途 | 示例 |
|------|------|------|
| GET | 查询资源 | `GET /users` 获取用户列表 |
| POST | 创建资源 | `POST /users` 创建用户 |
| PUT | 完整更新 | `PUT /users/123` 完整更新用户 |
| PATCH | 部分更新 | `PATCH /users/123` 更新部分字段 |
| DELETE | 删除资源 | `DELETE /users/123` 删除用户 |

### 1.3 状态码使用

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | 成功返回 |
| 201 | Created | 资源创建成功 |
| 204 | No Content | 删除成功，无返回内容 |
| 400 | Bad Request | 参数错误 |
| 401 | Unauthorized | 未认证 |
| 403 | Forbidden | 无权限 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突 |
| 422 | Unprocessable Entity | 验证错误 |
| 429 | Too Many Requests | 请求过于频繁 |
| 500 | Internal Server Error | 服务器错误 |

## 二、请求格式

### 2.1 分页请求

```
GET /api/v1/users?page=1&page_size=20&sort_by=created_at&sort_order=desc
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，默认 1 |
| page_size | int | 否 | 每页数量，默认 10，最大 100 |
| sort_by | string | 否 | 排序字段 |
| sort_order | string | 否 | 排序方向 asc/desc |

### 2.2 查询参数

```
GET /api/v1/users?status=ACTIVE&role=ADMIN&created_after=2024-01-01
```

## 三、响应格式

### 3.1 成功响应

```json
// 单个资源
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "status": "ACTIVE"
  },
  "timestamp": 1704067200000
}

// 分页响应
{
  "code": 0,
  "message": "success",
  "data": [...],
  "page": 1,
  "page_size": 10,
  "total": 100,
  "total_pages": 10,
  "timestamp": 1704067200000
}
```

### 3.2 错误响应

```json
{
  "code": 2001,
  "message": "用户不存在",
  "error": {
    "field": "id",
    "reason": "用户ID不存在"
  },
  "timestamp": 1704067200000
}

// 验证错误
{
  "code": 1001,
  "message": "参数验证失败",
  "errors": [
    {"field": "username", "message": "用户名不能为空"},
    {"field": "email", "message": "邮箱格式不正确"}
  ]
}
```

## 四、错误码体系

### 4.1 错误码范围

| 范围 | 类别 |
|------|------|
| 1000-1999 | 系统级错误 |
| 2000-2999 | 用户模块错误 |
| 3000-3999 | 订单模块错误 |
| 4000-4999 | 商品模块错误 |
| 5000-5999 | 支付模块错误 |

### 4.2 通用错误码

| 错误码 | 消息 | 说明 |
|--------|------|------|
| 0 | success | 成功 |
| 1001 | 参数无效 | 请求参数校验失败 |
| 1002 | 数据库错误 | 数据库操作失败 |
| 1003 | 缓存服务错误 | Redis 等缓存服务异常 |
| 2001 | 用户不存在 | 指定用户不存在 |
| 2002 | 用户已存在 | 用户名/邮箱已注册 |
| 2005 | 未授权 | 未登录或 token 无效 |
| 2006 | 权限不足 | 无权限访问 |

## 五、版本管理

### 5.1 版本控制策略

```
URL 路径版本：/api/v1/users
```

### 5.2 版本演进规则

1. **向后兼容**：新版本必须兼容旧版本的功能
2. **渐进废弃**：旧版本提供至少 6 个月的过渡期
3. **废弃通知**：通过响应头通知 `Deprecation` 和 `Sunset`

## 六、安全规范

### 6.1 认证授权

```http
# Bearer Token
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# API Key
X-API-Key: your-api-key
```

### 6.2 敏感数据处理

- 密码不返回给客户端
- 信用卡号等敏感信息脱敏返回
- 请求日志中脱敏敏感参数

### 6.3 限流

```http
# 响应头
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1704067200
```
