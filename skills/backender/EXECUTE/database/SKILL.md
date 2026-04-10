# 数据库设计

数据库设计和开发工作流规范。

## 何时使用

- 创建新的数据库表
- 修改现有表结构
- 编写 SQL 查询
- 执行数据迁移

## 命名规范

```
表名：{prefix}_{entity}
- 使用英文单数名词
- 单词间用下划线
- 带业务前缀

示例：
- sys_user (系统用户)
- ord_order (订单)
- biz_product_category (商品分类)

字段名：snake_case
- 主键：id
- 外键：{table}_id
- 时间：created_at, updated_at
- 布尔：is_xxx, has_xxx
```

## 表设计规范

```sql
-- 标准表结构
CREATE TABLE user (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    username VARCHAR(50) NOT NULL COMMENT '用户名',
    email VARCHAR(100) COMMENT '邮箱',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1-启用 0-禁用',
    
    -- 通用字段
    created_by VARCHAR(64) NOT NULL DEFAULT '' COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_by VARCHAR(64) NOT NULL DEFAULT '' COMMENT '更新人',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at DATETIME NULL COMMENT '删除时间',
    version INT NOT NULL DEFAULT 1 COMMENT '版本号',
    
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    KEY idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

## 字段类型选择

| 场景 | 推荐类型 | 说明 |
|------|----------|------|
| 主键 ID | BIGINT | 避免溢出 |
| 枚举状态 | TINYINT | 1=启用 0=禁用 |
| 金额 | DECIMAL(18,2) | 精确计算 |
| 文本 | VARCHAR | <65535 字符 |
| 长文本 | TEXT | >65535 字符 |
| JSON | JSON | 结构化数据 |
| 时间 | DATETIME | 含时分秒 |
| IP 地址 | VARCHAR(45) | 支持 IPv6 |

## 索引设计

### 索引原则

- WHERE 条件频繁使用的字段
- JOIN 连接的字段
- ORDER BY 排序的字段
- SELECT 中 DISTINCT 的字段

### 联合索引

```sql
-- 最左前缀原则
CREATE INDEX idx_order_user_status ON order(user_id, status);

-- 支持查询：
-- ✓ WHERE user_id = ? 
-- ✓ WHERE user_id = ? AND status = ?
-- ✗ WHERE status = ?
```

## SQL 编写规范

```sql
-- 明确列出字段
SELECT id, username, email FROM user;

-- 使用 LIMIT
SELECT * FROM order LIMIT 100;

-- 批量操作
INSERT INTO user (username, email) VALUES 
('zhangsan', 'zhangsan@example.com'),
('lisi', 'lisi@example.com');
```

### 避免的写法

```sql
-- ✗ 函数作用于索引字段
SELECT * FROM order WHERE YEAR(created_at) = 2024;

-- ✗ SELECT *
SELECT id, username FROM user WHERE id = 1;  -- ✓
```

### 大数据量分页

```sql
-- 低效：
SELECT * FROM user ORDER BY id LIMIT 10000000, 10;

-- 高效：
SELECT * FROM user WHERE id > 10000000 ORDER BY id LIMIT 10;
```

## 数据迁移

### 迁移流程

1. 创建备份表
2. 执行 DDL
3. 数据迁移
4. 验证数据
5. 清理备份

### 迁移示例

```sql
-- 1. 备份
CREATE TABLE user_20240101 AS SELECT * FROM user;

-- 2. 修改结构
ALTER TABLE user ADD COLUMN nickname VARCHAR(50);

-- 3. 迁移数据
UPDATE user SET nickname = username WHERE nickname IS NULL;

-- 4. 验证
SELECT COUNT(*) FROM user WHERE nickname IS NULL;  -- 应为 0
```
