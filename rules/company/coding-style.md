# 公司通用编码规范

> 企业级编码标准 - 适用于所有技术栈

## 版本信息

- **版本**: 1.0.0
- **生效日期**: 2024-01-01

## 一、核心原则

### 1.1 不可变性原则（关键）

**始终创建新对象，永远不要修改现有对象。**

```python
# 错误做法：就地修改
def update_order(order, field, value):
    order[field] = value  # 变异！
    return order

# 正确做法：返回新副本
def update_order(order, field, value):
    return {**order, field: value}  # 创建新对象
```

**原理：** 不可变数据防止隐藏副作用，使调试更容易，支持安全的并发操作。

### 1.2 简洁原则 (KISS)

- 优先选择最简单的可行方案
- 避免过早优化
- 为清晰性而非聪明性优化

### 1.3 DRY 原则

- 将重复逻辑提取为共享函数
- 避免复制粘贴导致实现漂移
- 当重复真实存在而非推测时引入抽象

### 1.4 YAGNI 原则

- 不构建尚未需要的功能或抽象
- 避免投机性通用化
- 从简单开始，有压力时再重构

## 二、代码组织

### 2.1 文件组织

**小文件优先于大文件：**
- 高内聚，低耦合
- 典型 200-400 行，最多 800 行
- 从大模块中提取工具函数
- 按功能/领域组织，而非按类型

### 2.2 命名规范

| 类型 | 命名方式 | 示例 |
|------|----------|------|
| 类、接口、类型 | PascalCase | `UserService`, `OrderDTO` |
| 函数、方法、变量 | camelCase | `getUserById`, `totalPrice` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT`, `API_BASE_URL` |
| 布尔值 | `is`/`has`/`should`/`can` 前缀 | `isActive`, `hasPermission` |

### 2.3 函数设计

- 函数应小而专注（<50 行）
- 一个函数只做一件事
- 避免深层嵌套（>4 层）
- 使用早期返回减少嵌套

## 三、错误处理

### 3.1 错误处理原则

**始终全面处理错误：**
- 在每一层显式处理错误
- 在 UI 代码中提供用户友好的错误消息
- 在服务端记录详细的错误上下文
- 永远不要静默吞掉错误

### 3.2 错误消息规范

```python
# 好的做法：包含上下文信息
raise OrderNotFoundException(f"订单不存在: id={order_id}, 用户={user_id}")

# 不好的做法：消息太泛泛
raise Exception("未找到")
```

### 3.3 日志记录

```python
# 好的做法：包含足够的上下文
logger.error(f"处理订单失败: order_id={order_id}", exc_info=True)

# 不好的做法：日志缺乏上下文
logger.error("处理失败")
```

## 四、输入验证

### 4.1 验证时机

**在系统边界验证所有输入：**
- API 请求参数
- 用户输入
- 文件内容
- 外部系统响应

### 4.2 快速失败原则

```python
# 好的做法：早期验证
def process_order(order_data):
    if not order_data:
        raise ValueError("订单数据不能为空")
    validate_order_items(order_data.get('items', []))
    # 业务逻辑...

# 不好的做法：延迟验证
def process_order(order_data):
    # 很多业务逻辑...
    # 然后才验证
```

## 五、安全规范

### 5.1 敏感信息

- **禁止**硬编码密钥、密码、令牌
- 使用环境变量或密钥管理服务
- 日志中不得包含敏感信息

### 5.2 SQL 注入防护

```python
# 错误做法：字符串拼接
query = f"SELECT * FROM users WHERE id = {user_id}"

# 正确做法：参数化查询
query = "SELECT * FROM users WHERE id = %s"
cursor.execute(query, (user_id,))
```

## 六、代码质量清单

完成工作前检查：
- [ ] 代码可读且命名良好
- [ ] 函数小而专注（<50 行）
- [ ] 文件聚焦（<800 行）
- [ ] 无深层嵌套（>4 层）
- [ ] 正确处理错误
- [ ] 无硬编码值（使用常量/配置）
- [ ] 使用不可变模式
- [ ] 添加了必要的测试

## 七、提交规范

格式：`<type>: <description>`

| Type | 说明 |
|------|------|
| feat | 新功能 |
| fix | Bug 修复 |
| refactor | 重构 |
| docs | 文档更新 |
| test | 测试 |
| chore | 构建/工具 |

## 八、相关文档

- `rules/java/` - Java 技术栈规范
- `rules/python/` - Python 技术栈规范
- `rules/golang/` - Go 技术栈规范
- `rules/common/` - 通用规范
