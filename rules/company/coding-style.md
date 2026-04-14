# 公司统一编码规范

> 企业级编码标准 - 适用于所有技术栈（Java / Python / Go）

## 一、核心原则

### 1.1 不可变性原则（关键）

**始终创建新对象，永远不要修改现有对象。**

**原理：** 不可变数据防止隐藏副作用，使调试更容易，支持安全的并发操作。

### 1.2 KISS 原则（保持简单）

- 优先选择最简单的可行方案
- 避免过早优化
- 为清晰性而非聪明性优化

### 1.3 DRY 原则（不要重复）

- 将重复逻辑提取为共享函数
- 避免复制粘贴导致实现漂移
- 当重复真实存在而非推测时引入抽象

### 1.4 YAGNI 原则（你不需要它）

- 不构建尚未需要的功能或抽象
- 避免投机性通用化
- 从简单开始，有压力时再重构

## 二、代码组织

### 2.1 文件组织

**小文件优先于大文件：**

- 高内聚，低耦合
- 典型 200-400 行，最多 500 行
- 从大模块中提取工具函数
- 按功能/领域组织，而非按类型

### 2.2 命名规范（跨语言）

| 类型 | Java | Python | Go |
|------|------|--------|-----|
| 类、接口、类型 | PascalCase | PascalCase | PascalCase |
| 函数、方法、变量 | camelCase | snake_case | camelCase |
| 常量 | UPPER_SNAKE_CASE | UPPER_SNAKE_CASE | PascalCase（导出）/ camelCase（包内）；仅在协议或历史兼容场景下使用 UPPER_SNAKE_CASE |
| 包名 | 全小写 | 全小写 | 全小写 |
| 布尔值 | is/has/should 前缀 | is/has/should 前缀 | 优先语义化命名，必要时使用 is/has/can 前缀 |
| 文件名 | PascalCase.java | snake_case.py | snake_case.go |

**补充说明：** 框架特定命名遵循框架规范。例如 React hooks 使用 `useXxx`，但这不改变跨语言基础规则。

### 2.3 函数设计

- 函数应小而专注（<50 行）
- 一个函数只做一件事
- 避免深层嵌套（>4 层）
- 使用早期返回减少嵌套

## 三、错误处理

### 3.1 错误处理原则

**始终全面处理错误：**

- 在每一层显式处理错误
- 在 UI/API 代码中提供用户友好的错误消息
- 在服务端记录详细的错误上下文
- 永远不要静默吞掉错误

### 3.2 错误消息规范

```java
// Java
throw new BusinessException(ErrorCode.USER_NOT_FOUND, "用户不存在: id=" + userId);

// Python
raise UserNotFoundException(f"用户不存在: user_id={user_id}")

// Go
return nil, fmt.Errorf("UserService.GetUser: %w", err)
```

### 3.3 日志记录

```java
// Java
log.error("处理订单失败: orderId={}", orderId, e);

// Python
logger.error(f"处理订单失败: order_id={order_id}", exc_info=True)

// Go
logger.Error("处理订单失败", zap.Int64("order_id", orderID), zap.Error(err))
```

**日志规范：**

- `INFO` - 正常业务流程节点
- `WARN` - 业务异常（可预见的错误）
- `ERROR` - 系统异常（需要处理的错误）

## 四、输入验证

### 4.1 验证时机

**在系统边界验证所有输入：**

- API 请求参数
- 用户输入
- 文件内容
- 外部系统响应

### 4.2 快速失败原则

```java
// 好 - 早期验证
public void createOrder(OrderRequest request) {
    if (request == null) {
        throw new BusinessException(ErrorCode.PARAM_INVALID, "订单数据不能为空");
    }
    validateOrderItems(request.getItems());
    // 业务逻辑...
}
```

## 五、安全规范

### 5.1 敏感信息

- **禁止**硬编码密钥、密码、令牌
- 使用环境变量或密钥管理服务
- 日志中不得包含敏感信息

### 5.2 SQL 注入防护

```java
// 错误 - 字符串拼接
String sql = "SELECT * FROM users WHERE id = " + userId;

// 正确 - MyBatis-Plus 参数化
List<UserDO> selectByIds(List<Long> ids);
```

### 5.3 密码安全

- 使用 bcrypt / Argon2 存储密码
- 禁止 MD5 / SHA1 作为密码哈希

## 六、代码质量清单

完成工作前检查：

- [ ] 代码可读且命名良好
- [ ] 函数小而专注（<50 行）
- [ ] 文件聚焦（<500 行）
- [ ] 无深层嵌套（>4 层）
- [ ] 正确处理错误
- [ ] 无硬编码值（使用常量/配置）
- [ ] 使用不可变模式
- [ ] 添加了必要的测试

## 七、技术栈约束

| 技术栈 | 版本要求 | ORM | Redis | 禁止 |
|--------|----------|-----|-------|------|
| Java 8 | 8 | MyBatis-Plus | Redisson | JPA, StringRedisTemplate |
| Java 17 | 17 | MyBatis-Plus | Redisson | JPA, StringRedisTemplate |
| Python | 3.11+ | SQLAlchemy 2.x | redis-py | Django（无 FastAPI） |
| Go | 1.21+ | GORM / sqlx | go-redis | - |

## 八、相关文档

- `rules/java/` - Java 技术栈规范
- `rules/python/` - Python 技术栈规范
- `rules/golang/` - Go 技术栈规范
- `rules/common/` - 通用规范（Agent、代码审查等）
