# Go PostgreSQL 接入与迁移规范

适用于 Go 后端服务通过 GORM、`database/sql` 或 `sqlx` 接入 PostgreSQL。若项目已稳定使用 `database/sql` / `sqlx`，普通功能开发应优先沿用现状，不强制切换到 GORM。

## 何时使用

- Go 服务以 PostgreSQL 作为主库
- 需要配置 GORM 与 `sql.DB` 连接池
- 需要规范事务传递、迁移文件与查询超时

## 读取顺序

1. `rules/common/database.md`
2. `skills/backender/database-postgres.md`
3. 本文件

## 核心选型

| 组件 | 推荐 | 说明 |
| ---- | ---- | ---- |
| Driver | `gorm.io/driver/postgres` | GORM 场景默认；原生 SQL 场景可沿用现有驱动封装 |
| ORM | GORM 1.25.x | 新模块默认；存量模块可沿用 `database/sql` / `sqlx` |
| 原生查询 | `database/sql` | 热点 SQL、批量任务、复杂聚合可下沉 |
| 迁移 | 项目现状优先 | 无现成工具时优先 SQL 文件版本化 |

## 一、连接与连接池

```go
package database

import (
    "fmt"
    "time"

    "gorm.io/driver/postgres"
    "gorm.io/gorm"
)

func NewPostgresDB(dsn string) (*gorm.DB, error) {
    db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
    if err != nil {
        return nil, fmt.Errorf("open postgres: %w", err)
    }

    sqlDB, err := db.DB()
    if err != nil {
        return nil, fmt.Errorf("get sql.DB: %w", err)
    }

    sqlDB.SetMaxOpenConns(25)
    sqlDB.SetMaxIdleConns(10)
    sqlDB.SetConnMaxIdleTime(10 * time.Minute)
    sqlDB.SetConnMaxLifetime(60 * time.Minute)

    return db, nil
}
```

### DSN 要求

```text
host=localhost user=postgres password=secret dbname=app port=5432 sslmode=disable application_name=my-service statement_timeout=30000
```

- 必须声明 `statement_timeout` 或等价超时策略。
- Web 服务、批处理、消费任务应使用不同连接池容量。
- 只读库与主库分离时，应有独立连接构造函数或配置项。

## 二、仓储与事务传递

```go
func (s *OrderService) CreateOrder(ctx context.Context, req *CreateOrderRequest) (*Order, error) {
    return withTx(ctx, s.db, func(tx *gorm.DB) (*Order, error) {
        repo := s.orderRepo.WithTx(tx)
        order, err := repo.Create(ctx, req)
        if err != nil {
            return nil, err
        }
        return order, nil
    })
}
```

- Service / Application 定义事务边界。
- Repository 通过 `WithTx(tx)` 或显式传 `*gorm.DB` 继承事务上下文。
- 不要在 handler 层开启事务。
- 远程调用、消息发送不要包在长事务里。

## 三、查询与模型边界

- 表结构、索引模式、分页策略按 `skills/backender/database-postgres.md` 执行。
- 简单 CRUD 使用 GORM，复杂查询可落到 `Raw` / `database/sql`，但仍要遵守参数化与索引说明。
- Model 负责数据库映射，DTO 负责外部接口，禁止 handler 直接暴露数据库模型。

## 四、迁移策略

项目已有迁移工具则沿用项目现状；若无统一工具，至少保证 SQL 文件版本化与 up/down 成对。

### 推荐目录

```text
migrations/
├── 20260415_001_create_user.up.sql
├── 20260415_001_create_user.down.sql
├── 20260416_001_add_user_status_idx.up.sql
└── 20260416_001_add_user_status_idx.down.sql
```

### SQL 示例

```sql
-- 20260415_001_create_user.up.sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY,
    username TEXT NOT NULL,
    status SMALLINT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_status_created_at ON users (status, created_at DESC);
```

```sql
-- 20260415_001_create_user.down.sql
DROP INDEX IF EXISTS idx_users_status_created_at;
DROP TABLE IF EXISTS users;
```

### 迁移约束

- 不论使用 goose、golang-migrate 还是自定义 runner，都必须保证版本有序、可追踪、可回滚。
- 大表索引、数据回填、锁风险要额外说明执行窗口。

## 五、监控与告警

- `sql.DB` 活跃连接 / 空闲连接 / 等待连接
- 查询延迟 P95 / P99
- 慢查询数量
- 锁等待与死锁
- 迁移执行失败次数

## 六、检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| Driver | PostgreSQL DSN 与超时参数明确 | ⬜ |
| Pool | `SetMaxOpenConns` / `SetMaxIdleConns` / 生命周期已配置 | ⬜ |
| Tx | 事务边界在 Service / Application 层 | ⬜ |
| Migration | 版本、up/down、执行说明明确 | ⬜ |
| PostgreSQL | 已先读取共享 PostgreSQL 规范 | ⬜ |

## 七、参考

- `rules/common/database.md` - 通用数据库治理原则
- `skills/backender/database-postgres.md` - PostgreSQL 共享规范
- `skills/backender/golang/SKILL.md` - Go 后端工作流
