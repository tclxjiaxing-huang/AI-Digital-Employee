# PostgreSQL 共享规范

> 本文件沉淀 **Python / Go 共享** 的 PostgreSQL 能力：索引、数据类型、分页、并发控制、诊断与监控。驱动、ORM、连接池 API 与迁移工具细节，分别在各语言 `database.md` 中补充。

## 何时使用

- 使用 PostgreSQL 作为主库、只读库或任务队列存储
- 设计模式、索引、JSONB、分页、并发控制
- 排查 PostgreSQL 慢查询与锁竞争问题

## 前置阅读

先读 `rules/common/database.md`，再读本文件；最后回到具体语言：

- Python：`skills/backender/python/database.md`
- Go：`skills/backender/golang/database.md`

## 一、数据类型选择

| 场景 | 推荐类型 | 避免 |
| ---- | -------- | ---- |
| 主键 | `bigint` / 项目统一 ID | `int` |
| 字符串 | `text` | 机械使用 `varchar(255)` |
| 时间戳 | `timestamptz` | `timestamp`（若项目要求时区） |
| 金额 | `numeric(18,2)` 或更高精度 | `float` / `double precision` |
| 半结构化数据 | `jsonb` | 大量结构化字段硬塞 `text` |
| 布尔标志 | `boolean` | `varchar`, `int` 伪布尔 |

## 二、索引模式

### 2.1 B-tree

```sql
CREATE INDEX idx_order_status_created_at ON orders (status, created_at DESC);
```

- 等值过滤字段在前，范围字段在后。
- 组合索引顺序必须贴合实际 where/order by。

### 2.2 部分索引

```sql
CREATE INDEX idx_user_email_active ON users (email) WHERE deleted_at IS NULL;
```

- 适合软删除、状态过滤、租户分区等高频子集查询。

### 2.3 GIN

```sql
CREATE INDEX idx_article_tags_gin ON articles USING gin (tags);
CREATE INDEX idx_order_extra_gin ON orders USING gin (extra_jsonb);
```

- 适合 `jsonb @>`、数组包含、全文搜索字典场景。
- 不要为低频 JSON 字段无脑加 GIN。

### 2.4 BRIN

```sql
CREATE INDEX idx_event_created_at_brin ON events USING brin (created_at);
```

- 适合时间序列、日志、审计等天然顺序追加大表。

## 三、常见查询模式

### 3.1 UPSERT

```sql
INSERT INTO settings (user_id, key, value)
VALUES (123, 'theme', 'dark')
ON CONFLICT (user_id, key)
DO UPDATE SET value = EXCLUDED.value;
```

### 3.2 Keyset 分页

```sql
SELECT id, name, created_at
FROM products
WHERE id < $1
ORDER BY id DESC
LIMIT 20;
```

- 大分页、滚动列表、导出优先使用 Keyset。
- 只有后台管理小页码查询才默认 OFFSET/LIMIT。

### 3.3 任务抢占

```sql
UPDATE jobs
SET status = 'processing'
WHERE id = (
  SELECT id
  FROM jobs
  WHERE status = 'pending'
  ORDER BY created_at
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING *;
```

- 用于任务队列、补偿任务、异步消费抢占。

## 四、并发与一致性

- 高频写链路优先短事务，禁止长事务包裹远程调用。
- 对同一业务对象的并发更新，优先唯一约束、乐观锁或显式状态机，不靠“先查后写”裸奔。
- 任务表、队列表场景优先 `FOR UPDATE SKIP LOCKED`。
- 需要幂等时，优先唯一索引 + 状态字段，而不是只靠应用内存锁。

## 五、迁移注意事项

- 大表加列优先可空列 / 默认值分步变更，避免一次性重写整表。
- 新增索引前先评估是否需要 `CONCURRENTLY`。
- 迁移中涉及 `jsonb` 回填、索引构建、分区切换时，必须有窗口与回滚方案。
- 不要在迁移脚本中混入不可验证的业务数据修正逻辑。

## 六、诊断与监控

### 6.1 常用诊断

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

SELECT query, mean_exec_time, calls
FROM pg_stat_statements
WHERE mean_exec_time > 100
ORDER BY mean_exec_time DESC;
```

```sql
SELECT pid, wait_event_type, wait_event, query
FROM pg_stat_activity
WHERE state <> 'idle';
```

### 6.2 监控基线

- 连接数与连接耗尽告警
- 慢查询数量与 P95 / P99
- 锁等待与死锁
- autovacuum 延迟与膨胀趋势
- 复制延迟（如存在只读链路）

## 七、检查清单

- [ ] 数据类型与时区策略统一
- [ ] 索引选择与查询模式匹配
- [ ] 大分页已改为 Keyset / Cursor
- [ ] 任务抢占场景使用 `SKIP LOCKED` 或等价方案
- [ ] 慢查询、锁等待、连接数已纳入监控

## 八、参考

- `rules/common/database.md` - 通用数据库治理原则
- `skills/backender/python/database.md` - Python PostgreSQL 接入与迁移
- `skills/backender/golang/database.md` - Go PostgreSQL 接入与迁移
