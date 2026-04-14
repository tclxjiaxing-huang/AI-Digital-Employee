# API 设计模式

用于设计一致、开发者友好的 REST API 的约定和最佳实践。

默认以 `rules/company/api.md` 作为响应包装、错误码和分页字段的最终来源。

## 何时使用

- 设计新的 API 端点
- 审查现有 API 契约
- 添加分页、过滤或排序
- 为 API 实现错误处理
- 规划 API 版本控制策略

## 资源设计

### URL 结构

```
# 资源是名词，复数，小写，kebab-case
GET    /api/v1/users
GET    /api/v1/users/:id
POST   /api/v1/users
PUT    /api/v1/users/:id
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id

# 子资源表示关系
GET    /api/v1/users/:id/orders
POST   /api/v1/users/:id/orders

# 不映射到 CRUD 的操作（谨慎使用动词）
POST   /api/v1/orders/:id/cancel
POST   /api/v1/auth/login
```

### 命名规则

```
# 正确
/api/v1/team-members          # 多词资源使用 kebab-case
/api/v1/orders?status=active  # 查询参数用于过滤

# 错误
/api/v1/getUsers              # URL 中使用动词
/api/v1/user                  # 使用单数
```

## HTTP 方法和状态码

| 方法   | 用途               |
| ------ | ------------------ |
| GET    | 检索资源           |
| POST   | 创建资源，触发操作 |
| PUT    | 完全替换资源       |
| PATCH  | 部分更新资源       |
| DELETE | 删除资源           |

### 状态码参考

```
# 成功
200 OK                    — GET、PUT、PATCH
201 Created               — POST（包含 Location 头）
204 No Content            — DELETE（无响应体）

# 客户端错误
400 Bad Request           — 验证失败
401 Unauthorized          — 缺少或无效的认证
403 Forbidden             — 已认证但未授权
404 Not Found             — 资源不存在
409 Conflict              — 重复条目
429 Too Many Requests     — 超出速率限制

# 服务器错误
500 Internal Server Error — 意外失败
503 Service Unavailable   — 临时过载
```

## 响应格式

### 成功响应

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "abc-123",
    "email": "alice@example.com",
    "name": "Alice"
  },
  "timestamp": 1704067200000
}
```

### 集合响应（带分页）

```json
{
  "data": [...],
  "code": 0,
  "message": "success",
  "page": 1,
  "page_size": 20,
  "total": 142,
  "total_pages": 8,
  "timestamp": 1704067200000
}
```

### 错误响应

```json
{
  "code": 1001,
  "message": "参数验证失败",
  "errors": [
    {
      "field": "email",
      "message": "邮箱格式不正确"
    }
  ],
  "timestamp": 1704067200000
}
```

## 分页

### 基于偏移量（适合小数据集）

```
GET /api/v1/users?page=2&page_size=20
```

### 基于游标（适合大数据集）

```
GET /api/v1/users?cursor=eyJpZCI6MTIzfQ&limit=20
```

## 过滤和排序

```
# 简单等值
GET /api/v1/orders?status=active

# 比较运算符
GET /api/v1/products?price[gte]=10&price[lte]=100

# 排序（前缀 - 表示降序）
GET /api/v1/products?sort=-created_at
```

## 速率限制

```
HTTP/1.1 429 Too Many Requests
Retry-After: 60
{
  "code": 1029,
  "message": "请求过于频繁，请 60 秒后重试",
  "timestamp": 1704067200000
}
```

## API 设计检查清单

发布新端点之前：

- [ ] 资源 URL 遵循命名约定（复数、kebab-case、无动词）
- [ ] 使用了正确的 HTTP 方法
- [ ] 返回适当的状态码
- [ ] 输入已通过模式验证
- [ ] 错误响应遵循标准格式
- [ ] 列表端点已实现分页
- [ ] 需要认证
- [ ] 已配置速率限制
- [ ] 响应不泄露内部细节
