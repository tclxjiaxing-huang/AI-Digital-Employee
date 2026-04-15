# Java 关系型数据库设计规范

适用于 Java 后端服务在 **MySQL / OceanBase / TiDB** 场景下进行数据库建模、查询设计、事务治理与迁移规划。

## 何时使用

- 设计 Java 服务的关系型数据模型
- 判断 MySQL、OceanBase、TiDB 的职责边界
- 设计读写分离、只读库、分析库查询路径
- 评审 Java 服务的数据迁移、索引和分页策略

## 读取顺序

1. `rules/common/database.md`
2. 本文件
3. 接入层文档：
   - `skills/backender/java/middleware/mysql.md`
   - `skills/backender/java/middleware/dal.md`

## 一、数据库版图与职责

| 数据库 | 默认职责 | 适合场景 | 不适合场景 |
| ------ | -------- | -------- | ---------- |
| MySQL | 主交易库 | OLTP、事务写入、核心状态流转 | 重报表、大宽表深分页 |
| OceanBase | 只读兼容库 | 大查询、只读流量、兼容 MySQL 协议的扩展读场景 | 默认主写链路 |
| TiDB | 分析/宽表库 | 工单、报表、分析类查询、大宽表检索 | 核心交易强一致写路径 |

### 版图原则

- 核心交易写入默认走 MySQL 主库。
- OceanBase 默认视为 **只读兼容库**，除非项目明确声明承担写流量。
- TiDB 默认承担大宽表、工单、报表、统计类查询，不与交易主链路混用事务语义。
- 一个接口若跨 MySQL / OceanBase / TiDB 聚合数据，必须在 `interfaces.md` 中写明一致性与超时预期。

## 二、建模规范

### 2.1 主表字段

```sql
CREATE TABLE ord_order (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    order_no VARCHAR(64) NOT NULL COMMENT '订单号',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    amount DECIMAL(18,2) NOT NULL DEFAULT 0 COMMENT '金额',
    extra JSON NULL COMMENT '扩展字段',
    created_by VARCHAR(64) NOT NULL DEFAULT '' COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_by VARCHAR(64) NOT NULL DEFAULT '' COMMENT '更新人',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at DATETIME NULL COMMENT '删除时间',
    version INT NOT NULL DEFAULT 1 COMMENT '版本号',
    PRIMARY KEY (id),
    UNIQUE KEY uk_order_no (order_no),
    KEY idx_user_status_created_at (user_id, status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';
```

### 2.2 设计要求

- Java 关系型主表字段优先使用 MySQL 兼容类型，保证 MySQL / OceanBase 兼容。
- OceanBase 与 TiDB 共享读模型时，避免依赖不兼容方言特性。
- `JSON`、长文本、大对象字段必须明确查询责任；涉及过滤的 JSON 字段不得默认塞在 `extra` 中。
- 宽表、聚合表、统计表如果主要服务报表或搜索，不要与交易表强绑定。

## 三、索引与分页策略

### 3.1 索引

- MySQL / OceanBase 交易链路优先覆盖核心 where + order by 的组合索引。
- TiDB 查询如果面向大宽表，必须先确认排序列、过滤列与执行计划，不要照搬主库索引习惯。
- 复合索引优先顺序：等值过滤 → 范围过滤 → 排序字段。
- 新增索引必须补充 explain 结果与影响说明。

### 3.2 分页

```sql
-- 后台小列表可接受 OFFSET
SELECT id, order_no, status, created_at
FROM ord_order
WHERE user_id = ?
ORDER BY created_at DESC
LIMIT 20 OFFSET 40;

-- 大分页、导出、任务扫描改用游标分页
SELECT id, order_no, status, created_at
FROM ord_order
WHERE id < ?
ORDER BY id DESC
LIMIT 200;
```

- MySQL 主库禁止大 OFFSET 深翻页。
- OceanBase 只读库可承担大查询，但仍应优先 Keyset / 游标分页。
- TiDB 主要承担大宽表查询，分页策略必须与执行计划一起评审。

## 四、事务与一致性

- 交易写链路事务定义在 Application / Service 层。
- 单 MySQL 数据源事务使用本地事务即可。
- 跨 MySQL、OceanBase、TiDB 的业务默认不使用全局事务，优先事件、补偿、Outbox。
- 写主库、读只读库时，强一致查询必须显式回主库，不要隐式依赖只读链路同步速度。

## 五、迁移治理

### 5.1 迁移原则

- 优先加字段、加表、加索引的增量变更。
- 修改字段类型、重建索引、大表回填必须拆步骤执行。
- OceanBase、TiDB 相关 DDL 必须先验证兼容性，不允许默认拿 MySQL 脚本直接上线。

### 5.2 推荐流程

1. 评估影响数据源：MySQL / OceanBase / TiDB。
2. 先做非破坏性 DDL。
3. 回填数据并验证行数、空值、索引命中。
4. 双读 / 双写切换（如需要）。
5. 清理旧字段、旧索引、旧 SQL。

### 5.3 回滚要求

- 每个迁移都必须写回滚方案。
- 若 TiDB / OceanBase 只承担读流量，回滚时先切回 MySQL 主链路。
- 如果迁移涉及 XML 目录、DAL 路由、Mapper 切换，回滚必须包含代码层回退步骤。

## 六、监控与告警

- 主库连接池使用率
- 慢查询数量与 P95 / P99
- 主从或只读链路延迟
- 锁等待 / 死锁
- 报表类查询对 TiDB / OceanBase 的资源占用
- 迁移执行失败次数

## 七、检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 主库职责 | MySQL 主写链路清晰 | ⬜ |
| 只读职责 | OceanBase 只读边界清晰 | ⬜ |
| 分析职责 | TiDB 报表 / 宽表职责清晰 | ⬜ |
| 分页策略 | 大分页已改用游标 / Keyset | ⬜ |
| 迁移 | 兼容性、回滚、窗口说明完整 | ⬜ |
| 监控 | 主库、只读库、分析库指标已覆盖 | ⬜ |

## 八、参考

- `rules/common/database.md` - 通用数据库治理原则
- `skills/backender/java/middleware/mysql.md` - MySQL 兼容数据库接入
- `skills/backender/java/middleware/dal.md` - DAL 多数据源接入
- `skills/backender/java/project-structure.md` - Java 项目结构
