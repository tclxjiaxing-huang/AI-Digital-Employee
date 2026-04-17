# Python PostgreSQL 接入与迁移规范

适用于 Python 后端服务通过 SQLAlchemy、`psycopg` / `asyncpg` 与 Alembic 接入 PostgreSQL。若项目已使用 Django ORM、SQLAlchemy 1.4 或 psycopg 直连，普通功能开发应优先沿用现状。

## 何时使用

- Python 服务使用 PostgreSQL 作为主库
- 需要配置 SQLAlchemy 同步/异步引擎
- 需要规范 Session 生命周期、事务边界与 Alembic 迁移

## 读取顺序

1. `rules/common/database.md`
2. `skills/backender/database-postgres.md`
3. 本文件

## 核心选型

| 组件 | 推荐 | 说明 |
| ---- | ---- | ---- |
| 驱动 | `asyncpg` | FastAPI / asyncio 场景优先；同步场景可沿用 `psycopg` |
| ORM | SQLAlchemy 2.x | 新模块默认；存量模块可沿用当前 ORM 版本 |
| 迁移 | Alembic 1.13.x | Python 项目默认迁移工具 |
| 连接池 | SQLAlchemy 内置池 | 显式声明容量、回收与健康检查 |

## 一、Engine 与连接池配置

### 同步引擎

```python
from sqlalchemy import create_engine

engine = create_engine(
    "postgresql+psycopg://user:pass@localhost:5432/app",
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
    pool_timeout=30,
)
```

### 异步引擎

```python
from sqlalchemy.ext.asyncio import create_async_engine

async_engine = create_async_engine(
    "postgresql+asyncpg://user:pass@localhost:5432/app",
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
    pool_timeout=30,
    connect_args={
        "server_settings": {
            "application_name": "my-service",
            "statement_timeout": "30000",
        }
    },
)
```

### 连接池要求

- Web 服务、任务服务、批处理服务不要共用一套池参数。
- `pool_pre_ping=True` 必须开启，避免空闲连接失效后首个请求报错。
- `statement_timeout`、`pool_timeout`、`pool_recycle` 必须显式配置。
- 只读查询链路与写链路分离时，应使用独立 engine / sessionmaker。

## 二、Session 生命周期

```python
from sqlalchemy.ext.asyncio import async_sessionmaker

AsyncSessionLocal = async_sessionmaker(
    async_engine,
    expire_on_commit=False,
    autoflush=False,
)

async def get_db_session():
    async with AsyncSessionLocal() as session:
        yield session
```

- 一个请求使用一个 session。
- Repository 不负责 commit，事务边界放在 Application / Service 层。
- 禁止把 session 挂成全局单例。

## 三、事务边界

```python
from sqlalchemy.ext.asyncio import AsyncSession

class UserService:
    def __init__(self, session: AsyncSession, repo: UserRepository):
        self.session = session
        self.repo = repo

    async def create_user(self, request: CreateUserRequest) -> User:
        async with self.session.begin():
            user = await self.repo.create(request)
            return user
```

- Repository 负责查询与持久化，不负责定义业务事务。
- 跨 PostgreSQL 与 Redis / MQ / 外部 API 的链路不要包进一个大事务。
- 需要最终一致时，使用事件、Outbox 或补偿。

## 四、Alembic 迁移

### 目录结构

```text
alembic/
├── env.py
├── script.py.mako
└── versions/
```

### 常用命令

```bash
alembic revision -m "create user table"
alembic revision --autogenerate -m "add user status"
alembic upgrade head
alembic downgrade -1
alembic current
```

### 迁移脚本示例

```python
from alembic import op
import sqlalchemy as sa

revision = "20260415_001"
down_revision = "20260414_001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "user",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("username", sa.Text(), nullable=False),
        sa.Column("status", sa.SmallInteger(), nullable=False, server_default="1"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
    )
    op.create_index("idx_user_status_created_at", "user", ["status", "created_at"])


def downgrade() -> None:
    op.drop_index("idx_user_status_created_at", table_name="user")
    op.drop_table("user")
```

### Alembic 约束

- `--autogenerate` 结果必须人工审查，禁止直接提交。
- 大表索引、数据回填、锁风险必须额外写执行说明。
- 每个 revision 都要能映射到业务变更与回滚路径。

## 五、查询与性能

- 查询模式、索引、分页策略按 `skills/backender/database-postgres.md` 执行。
- 大分页接口优先 Keyset，不要让 API 默认 OFFSET 深翻页。
- JSONB、数组、全文检索字段必须先确认查询模式，再决定是否走 GIN。

## 六、监控与告警

- SQLAlchemy 连接池使用率
- 请求内数据库耗时
- 慢查询数量
- 锁等待 / 死锁
- Alembic 迁移失败次数

## 七、检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| Engine | 同步/异步引擎参数明确 | ⬜ |
| Pool | `pool_pre_ping`、容量、回收、超时已配置 | ⬜ |
| Session | 每请求一个 session，Service 定义事务边界 | ⬜ |
| Alembic | revision、upgrade、downgrade 流程明确 | ⬜ |
| PostgreSQL | 已先读取共享 PostgreSQL 规范 | ⬜ |

## 八、参考

- `rules/common/database.md` - 通用数据库治理原则
- `skills/backender/database-postgres.md` - PostgreSQL 共享规范
- `skills/backender/python/SKILL.md` - Python 后端工作流
- `skills/backender/python/fastapi.md` - FastAPI 专项
