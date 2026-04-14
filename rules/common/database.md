# 数据库设计规范

> 本文件定义后端项目数据库设计标准，适用于 Java / Python / Go 项目。

## 一、表命名规范

### 1.1 命名原则

| 规则 | 说明 | 示例 |
|------|------|------|
| 全小写 | 所有字符小写 | `task`, `user_project` |
| 下划线分隔 | 使用下划线分隔单词 | `created_at`, `project_id` |
| 单数名词 | 使用单数形式 | `task` 而非 `tasks` |
| 领域前缀 | 可选添加领域前缀 | `prj_task`, `usr_user` |

### 1.2 命名示例

```
✅ 正确
├── task                         # 任务表
├── project                      # 项目表
├── task_assignment              # 任务分配表（多对多关系）
├── user_profile                 # 用户配置表
└── audit_log                   # 审计日志表

❌ 错误
├── Tasks                       # 大写
├── taskList                    # 驼峰
├── tbl_task                    # 前缀
└── task_assignment_assignees   # 重复后缀
```

## 二、字段设计规范

### 2.1 主键设计

```sql
-- 方案 A：自增主键（传统）
CREATE TABLE task (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ...
);

-- 方案 B：UUID/GUID（分布式）
CREATE TABLE task (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    ...
);

-- 方案 C：雪花 ID（推荐高并发）
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    ...
);
```

**规范**：
- 优先使用雪花 ID 或 UUID
- 禁止使用有意义的主键（如业务编码）
- 主键名称统一为 `id`

### 2.2 外键设计

```sql
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,           -- 外键
    assignee_id BIGINT,                     -- 可空外键
    created_by BIGINT NOT NULL,            -- 创建人（不允许空）
    
    CONSTRAINT fk_task_project FOREIGN KEY (project_id) 
        REFERENCES project(id),
    CONSTRAINT fk_task_assignee FOREIGN KEY (assignee_id) 
        REFERENCES user(id)
);
```

**规范**：
- 外键字段使用 `_id` 后缀
- 外键列必须创建索引
- 禁止使用级联删除（使用软删除）

### 2.3 审计字段

```sql
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    
    -- 审计字段（必须）
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by BIGINT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by BIGINT,
    
    -- 软删除（推荐）
    deleted_at TIMESTAMP NULL,
    deleted_by BIGINT,
    
    -- 版本控制（可选）
    version INT NOT NULL DEFAULT 0
);

-- 创建审计触发器（MySQL）
DELIMITER $$
CREATE TRIGGER task_create_audit
AFTER INSERT ON task
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, user_id, new_value)
    VALUES ('task', NEW.id, 'INSERT', NEW.created_by, NULL);
END$$
DELIMITER ;
```

### 2.4 常用字段类型

| 业务场景 | 推荐类型 | 备选 |
|----------|----------|------|
| 状态/枚举 | `TINYINT` | `VARCHAR(20)` |
| 金额/精确值 | `DECIMAL(19,4)` | `BIGINT`(分) |
| 时间戳 | `TIMESTAMP` | `DATETIME` |
| 大文本 | `TEXT` | `JSON` |
| JSON 数据 | `JSON` | `TEXT` |
| IP 地址 | `VARCHAR(45)` | `INET_ATON()` |
| 手机号 | `VARCHAR(20)` | - |

## 三、索引设计

### 3.1 索引类型选择

| 索引类型 | 使用场景 | 示例 |
|----------|----------|------|
| 主键索引 | 主键 | `PRIMARY KEY (id)` |
| 唯一索引 | 唯一约束 | `UNIQUE (email)` |
| 普通索引 | 加速查询 | `INDEX (project_id)` |
| 组合索引 | 多条件查询 | `INDEX (project_id, status)` |
| 全文索引 | 文本搜索 | `FULLTEXT (title, content)` |

### 3.2 索引设计原则

```sql
-- ✅ 正确：为外键创建索引
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    assignee_id BIGINT,
    status TINYINT,
    
    INDEX idx_project_id (project_id),          -- 外键索引
    INDEX idx_assignee_id (assignee_id),        -- 外键索引
    INDEX idx_project_status (project_id, status)  -- 组合索引
);

-- ❌ 错误：索引过多或无索引
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    title VARCHAR(100),
    INDEX idx_all (project_id, title, status, created_at)  -- 过多字段
);
```

### 3.3 索引命名规范

```
idx_<table>_<column(s)>

idx_task_project_id           -- 单列
idx_task_project_status        -- 多列（按顺序）
idx_user_email                 -- 唯一索引可省略 idx_
uqe_user_email                 -- 或使用 uqe_ 前缀
```

## 四、事务规范

### 4.1 事务边界

```java
// Java - 事务边界在 Service 层
@Service
public class OrderService {
    
    @Transactional(rollbackFor = Exception.class)
    public Order createOrder(CreateOrderRequest request) {
        // 1. 校验库存
        inventoryService.checkStock(request.getItems());
        
        // 2. 创建订单
        Order order = orderRepository.save(Order.from(request));
        
        // 3. 扣减库存
        inventoryService.deductStock(request.getItems());
        
        // 4. 发送消息
        eventBus.publish(OrderCreatedEvent.from(order));
        
        return order;
    }
}
```

```python
# Python - 事务边界在 Service 层
class OrderService:
    def __init__(self, db: DatabaseSession):
        self.db = db
    
    @transactional
    async def create_order(self, request: CreateOrderRequest) -> Order:
        # 1. 校验库存
        await self.inventory_service.check_stock(request.items)
        
        # 2. 创建订单（在事务内）
        order = await self.order_repository.save(Order.from_request(request))
        
        # 3. 扣减库存
        await self.inventory_service.deduct_stock(request.items)
        
        # 4. 发送消息（事务外）
        await self.event_bus.publish(OrderCreatedEvent.from(order))
        
        return order
```

```go
// Go - 事务边界在 Repository 层
func (s *OrderService) CreateOrder(ctx context.Context, req *CreateOrderRequest) (*Order, error) {
    tx, err := s.db.BeginTx(ctx, nil)
    if err != nil {
        return nil, fmt.Errorf("begin transaction: %w", err)
    }
    defer tx.Rollback()

    // 使用 tx 执行操作
    order, err := s.orderRepo.WithTx(tx).Create(ctx, req)
    if err != nil {
        return nil, fmt.Errorf("create order: %w", err)
    }

    if err := tx.Commit(); err != nil {
        return nil, fmt.Errorf("commit: %w", err)
    }

    // 发送消息（事务外）
    s.eventBus.Publish(OrderCreatedEvent{OrderID: order.ID})

    return order, nil
}
```

### 4.2 事务隔离级别

```java
// Java - 按需设置隔离级别
@Transactional(isolation = Isolation.READ_COMMITTED)
public void transfer(Long fromId, Long toId, BigDecimal amount) {
    // ...
}
```

| 隔离级别 | 脏读 | 非重复读 | 幻读 | 性能 |
|----------|------|----------|------|------|
| READ_UNCOMMITTED | 可能 | 可能 | 可能 | 最高 |
| READ_COMMITTED | ❌ | 可能 | 可能 | - |
| REPEATABLE_READ | ❌ | ❌ | 可能 | - |
| SERIALIZABLE | ❌ | ❌ | ❌ | 最低 |

### 4.3 分布式事务

```yaml
# Saga 模式配置示例
saga:
  order:
    steps:
      - name: create_order
        compensation: cancel_order
      - name: reserve_inventory
        compensation: release_inventory
      - name: process_payment
        compensation: refund_payment
```

```python
# Python - 使用消息实现最终一致性
class OrderService:
    async def create_order(self, request):
        # 1. 创建订单（本地事务）
        order = await self.order_repo.save(Order(status="PENDING"))
        
        # 2. 发送库存预留消息
        await self.message_bus.send(
            "inventory.reserve",
            {"order_id": order.id, "items": request.items}
        )
        
        # 3. 发送支付消息
        await self.message_bus.send(
            "payment.process",
            {"order_id": order.id, "amount": request.amount}
        )
        
        return order
```

## 五、SQL 编写规范

### 5.1 参数化查询

```java
// ❌ 禁止：字符串拼接（SQL 注入）
String sql = "SELECT * FROM task WHERE id = " + id;

// ✅ 正确：参数化查询
@Select("SELECT * FROM task WHERE id = #{id}")
Task findById(@Param("id") Long id);
```

```python
# ❌ 禁止：字符串拼接
query = f"SELECT * FROM task WHERE id = {task_id}"

# ✅ 正确：参数化查询
result = session.execute(
    text("SELECT * FROM task WHERE id = :task_id"),
    {"task_id": task_id}
)
```

```go
// ❌ 禁止：Sprintf 拼接
query := fmt.Sprintf("SELECT * FROM task WHERE id = %s", id)

// ✅ 正确：参数化查询
row := db.QueryRowContext(ctx, "SELECT * FROM task WHERE id = $1", id)
```

### 5.2 批量操作

```sql
-- ✅ 正确：批量插入
INSERT INTO task (title, project_id, status) 
VALUES 
    ('Task 1', 1, 0),
    ('Task 2', 1, 0),
    ('Task 3', 1, 0);

-- ❌ 错误：循环单条插入
INSERT INTO task (title) VALUES ('Task 1');
INSERT INTO task (title) VALUES ('Task 2');
INSERT INTO task (title) VALUES ('Task 3');
```

```java
// MyBatis-Plus 批量插入
List<Task> tasks = Arrays.asList(task1, task2, task3);
taskRepository.saveBatch(tasks);
```

```python
# SQLAlchemy 批量插入
session.execute(
    insert(task_table),
    [{"title": "Task 1"}, {"title": "Task 2"}, {"title": "Task 3"}]
)
```

### 5.3 分页查询

```sql
-- MySQL 分页
SELECT * FROM task 
WHERE project_id = 1 AND status = 0
ORDER BY created_at DESC
LIMIT 20 OFFSET 40;

-- PostgreSQL 分页
SELECT * FROM task 
WHERE project_id = 1 AND status = 0
ORDER BY created_at DESC
LIMIT 20 OFFSET 40;
-- 或使用 KeySet 分页（性能更好）
SELECT * FROM task 
WHERE project_id = 1 AND status = 0 AND id < #{last_id}
ORDER BY id DESC
LIMIT 20;
```

## 六、数据库选型

### 6.1 选型矩阵

| 场景 | 推荐 | 备选 | 禁止 |
|------|------|------|------|
| OLTP 主库 | PostgreSQL | MySQL | - |
| OLAP/数据仓库 | ClickHouse | PostgreSQL | - |
| 缓存 | Redis | Memcached | - |
| 搜索 | Elasticsearch | MeiliSearch | - |
| 时序数据 | InfluxDB | TimescaleDB | - |
| 文档存储 | MongoDB | - | - |

### 6.2 连接池配置

```java
// HikariCP 配置（Java）
spring:
  datasource:
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      idle-timeout: 300000
      max-lifetime: 1800000
      connection-timeout: 30000
```

```python
# SQLAlchemy 连接池配置
engine = create_engine(
    "postgresql://user:pass@host/db",
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
)
```

## 七、迁移规范

### 7.1 迁移文件命名

```
V{version}__{description}.sql

V20240101_001__create_task_table.sql
V20240102_001__add_task_status_index.sql
V20240103_001__alter_task_add_deleted_at.sql
```

### 7.2 迁移内容规范

```sql
-- ✅ 正确：包含回滚语句
-- V20240101_001__create_task_table.sql

-- 创建表
CREATE TABLE task (
    id BIGINT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    project_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 回滚
-- DROP TABLE task;

-- ✅ 正确：可逆操作
ALTER TABLE task ADD COLUMN assignee_id BIGINT;
-- 回滚：ALTER TABLE task DROP COLUMN assignee_id;

-- ❌ 错误：不可逆操作
ALTER TABLE task MODIFY COLUMN title VARCHAR(200);  -- MySQL
ALTER TABLE task ALTER COLUMN title SET DEFAULT 0; -- PostgreSQL
```

## 八、检查清单

### 8.1 设计检查

- [ ] 表名使用小写+下划线
- [ ] 主键使用雪花 ID 或 UUID
- [ ] 外键已创建索引
- [ ] 常用查询字段已创建索引
- [ ] 审计字段已添加
- [ ] 软删除字段已添加（业务表）
- [ ] 敏感字段已加密

### 8.2 SQL 检查

- [ ] 所有查询使用参数化
- [ ] 禁止使用 SELECT *
- [ ] 禁止在生产环境执行 DELETE
- [ ] 批量操作使用批量 SQL
- [ ] 分页使用 LIMIT/OFFSET

## 九、参考

- `rules/common/ddd.md` - DDD 领域划分规范
- `rules/java/coding-style.md` - Java 编码规范
- `rules/python/coding-style.md` - Python 编码规范
- `rules/golang/coding-style.md` - Go 编码规范
