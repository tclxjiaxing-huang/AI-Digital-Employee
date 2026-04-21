# Python 测试规范

> 本文件继承 [../common/testing.md](../common/testing.md)，包含 Python 特定测试规范。示例默认以 `pytest` 与常见 Python Web 服务形态展开，项目已有测试框架和入口时优先沿用现状。

## 一、测试框架

| 类型 | 框架 | 用途 |
|------|------|------|
| 单元测试 | **pytest** | 业务逻辑测试 |
| Mock | **pytest-mock** / `unittest.mock` | 依赖模拟 |
| 覆盖率 | **pytest-cov** | 覆盖率报告 |
| 参数化 | **pytest.mark.parametrize** | 多场景测试 |
| 异步测试 | **pytest-asyncio** | 异步代码测试 |

## 适用策略

- **新项目默认**：可建立单元、集成、契约、E2E 的完整测试分层，并逐步收敛覆盖率。
- **存量维护**：优先补触达路径回归测试、特征测试或最小集成冒烟，不强推一次补齐整仓测试体系。
- **升级迁移**：先锁定旧行为，再用同一批测试验证迁移前后兼容范围。

### 安装依赖

```bash
pip install pytest pytest-mock pytest-cov pytest-asyncio
pip install httpx        # HTTP 客户端测试
pip install aiosqlite   # SQLite 异步驱动（测试用）
pip install moto[boto3,s3]  # S3 Mock
```

## 二、测试分层架构

### 2.1 四层测试模型

```
┌─────────────────────────────────────────────────────────────┐
│                    E2E Tests (E2E)                        │
│         真实 HTTP 调用，完整 Runtime（DB/Redis/MQ）          │
├─────────────────────────────────────────────────────────────┤
│                 Integration Tests (集成测试)               │
│          真实数据库，Mock 外部服务                          │
├─────────────────────────────────────────────────────────────┤
│                  Unit Tests (单元测试)                     │
│               Mock 所有依赖，仅测业务逻辑                   │
├─────────────────────────────────────────────────────────────┤
│                  Contract Tests (契约测试)                 │
│                    API 接口契约验证                        │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 各层特点

| 层级 | 速度 | 真实性 | 隔离性 | 使用场景 |
|------|------|--------|--------|----------|
| Unit | ~1ms | 低 | 高 | 业务逻辑、TDD |
| Integration | ~100ms | 中 | 中 | Repository、Service |
| E2E | ~1s | 高 | 低 | API、完整流程 |

## 三、测试组织

### 3.1 目录结构

```
src/
├── modules/
│   └── tasks/
│       ├── __init__.py
│       ├── service.py
│       ├── repository.py
│       └── __tests__/
│           ├── __init__.py
│           ├── conftest.py          # 共享 fixtures
│           ├── test_service.py      # Service 单元测试
│           └── test_repository.py   # Repository 集成测试
│
└── tests/
    ├── conftest.py                  # 全局 fixtures
    ├── integration/                  # 集成测试
    │   ├── conftest.py             # 集成测试 fixtures
    │   └── test_task_api.py        # API 集成测试
    └── e2e/                         # E2E 测试
        ├── conftest.py             # E2E fixtures
        └── test_task_workflow.py   # 端到端流程测试
```

### 3.2 命名规范

```python
# 文件: test_<模块名>.py
# 类名: Test<ClassName>
# 函数名: test_<场景>_<预期结果>

def test_create_task_success():
    """创建任务成功"""
    pass

def test_create_task_with_empty_title_raises_validation_error():
    """空标题创建任务抛出验证错误"""
    pass
```

## 四、Test Runtime 规范

### 4.1 为什么需要 Runtime

```
单元测试（Mock）→ 业务逻辑正确
     ↓
集成测试（真实DB）→ 数据层正确
     ↓
E2E 测试（完整Runtime）→ 部署正确
```

**关键点**：TDD 的"绿"不只是跑通，而是验证**真实的运行时行为**。

### 4.2 Runtime 组件矩阵

| 组件 | 用途 | 测试方式 | 本地启动 |
|------|------|----------|----------|
| PostgreSQL | 主数据库 | Testcontainers / 本地 Docker | `docker compose up -d postgres` |
| Redis | 缓存/会话 | Mock 或 Testcontainers | `docker compose up -d redis` |
| RabbitMQ | 消息队列 | Mock 或 Testcontainers | `docker compose up -d rabbitmq` |
| FastAPI | HTTP 服务 | TestClient / 真实启动 | 随应用启动 |
| S3 | 文件存储 | moto mock (boto3) | moto mock |

### 4.3 开发环境 Runtime 启动

```bash
# 启动完整测试 Runtime
docker compose -f docker-compose.test.yml up -d

# 查看 Runtime 状态
docker compose -f docker-compose.test.yml ps

# 查看日志
docker compose -f docker-compose.test.yml logs -f postgres

# 停止 Runtime
docker compose -f docker-compose.test.yml down -v
```

### 4.4 docker-compose.test.yml 示例

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5432:5432"
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test -d testdb"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 20s
      retries: 3

  # 注意：MinIO 仅用于本地开发，CI 环境使用 moto mock

volumes:
  postgres_test_data:
```

### 4.5 环境变量配置

```bash
# .env.test
# 数据库
DATABASE_URL=postgresql://test:test@localhost:5432/testdb
DATABASE_POOL_SIZE=5

# Redis
REDIS_URL=redis://localhost:6379/0

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672/

# MinIO
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=test-bucket

# 应用
APP_ENV=test
LOG_LEVEL=DEBUG
```

## 五、Fixture 规范

### 5.1 全局 Fixture（tests/conftest.py）

```python
# tests/conftest.py

import pytest
import os
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import NullPool

# 设置测试环境变量
os.environ["APP_ENV"] = "test"
os.environ["DATABASE_URL"] = "postgresql://test:test@localhost:5432/testdb"

@pytest.fixture(scope="session")
def database_url() -> str:
    """数据库连接 URL"""
    return os.environ.get("DATABASE_URL", "postgresql://test:test@localhost:5432/testdb")

@pytest.fixture(scope="session")
def db_engine(database_url: str):
    """会话级数据库引擎（所有测试共享）"""
    engine = create_engine(
        database_url,
        poolclass=NullPool,  # 集成测试用 NullPool
        echo=False,
    )
    # 初始化数据库结构
    from src.modules.tasks import Base
    Base.metadata.create_all(engine)
    
    yield engine
    
    engine.dispose()

@pytest.fixture
def db_session(db_engine) -> Generator[Session, None, None]:
    """每个测试一个数据库会话（自动回滚）"""
    connection = db_engine.connect()
    transaction = connection.begin()
    
    Session = sessionmaker(bind=connection)
    session = Session()
    
    yield session
    
    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture
def redis_client():
    """Redis 客户端"""
    import redis
    client = redis.from_url(os.environ.get("REDIS_URL", "redis://localhost:6379/0"))
    yield client
    client.flushdb()  # 测试后清空
    client.close()
```

### 5.2 领域层 Fixture（src/modules/tasks/__tests__/conftest.py）

```python
# src/modules/tasks/__tests__/conftest.py

import pytest
from unittest.mock import Mock, MagicMock
from tasks.service import TaskService
from tasks.repository import TaskRepository
from tasks.types import CreateTaskInput, Task

@pytest.fixture
def mock_repository():
    """模拟仓储层（单元测试用）"""
    return Mock(spec=TaskRepository)

@pytest.fixture
def real_repository(db_session):
    """真实仓储层（集成测试用）"""
    return TaskRepository(session=db_session)

@pytest.fixture
def task_service(mock_repository):
    """任务服务实例（Mock）"""
    return TaskService(repository=mock_repository)

@pytest.fixture
def task_service_real(real_repository):
    """任务服务实例（真实）"""
    return TaskService(repository=real_repository)

@pytest.fixture
def sample_task_data() -> dict:
    """示例任务数据"""
    return {
        "id": "task_001",
        "title": "测试任务",
        "status": "PENDING",
        "project_id": "proj_001",
    }
```

### 5.3 E2E Fixture（tests/e2e/conftest.py）

```python
# tests/e2e/conftest.py

import pytest
from httpx import AsyncClient, ASGITransport
from app import create_app

@pytest.fixture(scope="session")
def app():
    """创建应用实例"""
    return create_app()

@pytest.fixture(scope="session")
async def client(app):
    """异步 HTTP 客户端"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

@pytest.fixture(autouse=True)
async def cleanup_db():
    """每个测试后清理数据库"""
    yield
    # 清理逻辑在 db_session fixture 中自动回滚
```

## 六、单元测试示例

```python
# src/modules/tasks/__tests__/test_service.py

import pytest
from unittest.mock import Mock, AsyncMock
from tasks.service import TaskService, ValidationError, NotFoundError
from tasks.types import TaskStatus

class TestTaskService:

    def test_create_task_success(self, task_service, mock_repository, sample_task_data):
        """正常创建任务"""
        # Given
        mock_repository.find_project_by_id.return_value = {"id": "proj_001"}
        mock_repository.create.return_value = sample_task_data
        input_data = CreateTaskInput(
            title="测试任务",
            assigned_role="DEVELOPER"
        )

        # When
        result = task_service.create("proj_001", input_data)

        # Then
        assert result.title == "测试任务"
        assert result.status == TaskStatus.PENDING
        mock_repository.create.assert_called_once()

    def test_create_task_with_empty_title_raises_validation_error(
        self, task_service, mock_repository
    ):
        """空标题创建任务抛出验证错误"""
        # Given
        input_data = CreateTaskInput(title="", assigned_role="DEVELOPER")

        # When / Then
        with pytest.raises(ValidationError) as exc_info:
            task_service.create("proj_001", input_data)
        
        assert "标题不能为空" in str(exc_info.value)

    def test_create_task_project_not_found_raises_not_found_error(
        self, task_service, mock_repository
    ):
        """项目不存在时抛出未找到错误"""
        # Given
        mock_repository.find_project_by_id.return_value = None
        input_data = CreateTaskInput(title="测试任务", assigned_role="DEVELOPER")

        # When / Then
        with pytest.raises(NotFoundError) as exc_info:
            task_service.create("nonexistent", input_data)
        
        assert "项目不存在" in str(exc_info.value)
```

## 七、集成测试示例

```python
# tests/integration/test_task_repository.py

import pytest
from tasks.repository import TaskRepository
from tasks.types import TaskStatus

class TestTaskRepository:

    def test_save_and_find_by_id(self, db_session, sample_task_data):
        """保存并查询任务"""
        # Given
        repo = TaskRepository(session=db_session)

        # When
        saved = repo.save(sample_task_data)
        found = repo.find_by_id(saved.id)

        # Then
        assert found is not None
        assert found.title == sample_task_data["title"]
        assert found.status == TaskStatus.PENDING

    def test_find_by_project_id(self, db_session, sample_task_data):
        """按项目查询任务"""
        # Given
        repo = TaskRepository(session=db_session)
        repo.save(sample_task_data)
        repo.save({**sample_task_data, "id": "task_002", "title": "第二个任务"})

        # When
        tasks = repo.find_by_project_id("proj_001")

        # Then
        assert len(tasks) == 2

    def test_update_task_status(self, db_session, sample_task_data):
        """更新任务状态"""
        # Given
        repo = TaskRepository(session=db_session)
        saved = repo.save(sample_task_data)

        # When
        updated = repo.update_status(saved.id, TaskStatus.IN_PROGRESS)

        # Then
        assert updated.status == TaskStatus.IN_PROGRESS
        assert updated.updated_at > saved.created_at
```

## 八、E2E 测试示例

```python
# tests/e2e/test_task_workflow.py

import pytest
from httpx import ASGITransport, AsyncClient

class TestTaskWorkflow:

    @pytest.mark.asyncio
    async def test_create_and_get_task(self, client: AsyncClient):
        """完整流程：创建任务 → 查询任务"""
        # 1. 创建任务
        create_response = await client.post(
            "/api/v1/tasks",
            json={
                "project_id": "proj_001",
                "title": "E2E 测试任务",
                "assigned_role": "DEVELOPER"
            }
        )
        
        assert create_response.status_code == 201
        task_data = create_response.json()
        assert "id" in task_data
        assert task_data["title"] == "E2E 测试任务"
        
        task_id = task_data["id"]
        
        # 2. 查询任务
        get_response = await client.get(f"/api/v1/tasks/{task_id}")
        
        assert get_response.status_code == 200
        assert get_response.json()["id"] == task_id
        
        # 3. 验证任务列表
        list_response = await client.get("/api/v1/tasks?project_id=proj_001")
        
        assert list_response.status_code == 200
        tasks = list_response.json()["data"]
        assert any(t["id"] == task_id for t in tasks)

    @pytest.mark.asyncio
    async def test_create_task_with_invalid_input(self, client: AsyncClient):
        """验证错误输入"""
        response = await client.post(
            "/api/v1/tasks",
            json={
                "project_id": "proj_001",
                "title": "",  # 空标题
                "assigned_role": "DEVELOPER"
            }
        )
        
        assert response.status_code == 400
        assert "title" in response.json()["errors"]
```

## 九、TDD 流程

### 9.1 完整的 TDD 循环

```
┌──────────────────────────────────────────────────────────────┐
│  1. RED: 写测试（跑 E2E Runtime）                            │
│     - 启动 Runtime: docker compose -f docker-compose.test.yml up │
│     - 写失败的测试                                            │
│     - 运行: pytest tests/e2e/ -v                             │
│     - 确认测试失败                                            │
├──────────────────────────────────────────────────────────────┤
│  2. GREEN: 最小实现                                          │
│     - 实现最小代码让测试通过                                   │
│     - 运行: pytest tests/e2e/ -v                             │
│     - 确认测试通过                                            │
├──────────────────────────────────────────────────────────────┤
│  3. REFACTOR: 重构                                           │
│     - 优化代码结构                                            │
│     - 运行: pytest tests/ -v --cov                            │
│     - 确认所有测试通过 + 覆盖率达标                            │
├──────────────────────────────────────────────────────────────┤
│  4. 提交                                                     │
│     - 代码合并前运行完整测试套件                               │
│     - docker compose down  # 停止 Runtime                     │
└──────────────────────────────────────────────────────────────┘
```

### 9.2 TDD 启动脚本

```bash
#!/bin/bash
# scripts/tdd.sh

set -e

echo "=== 启动测试 Runtime ==="
docker compose -f docker-compose.test.yml up -d

# 等待服务就绪
echo "=== 等待服务就绪 ==="
until docker compose -f docker-compose.test.yml exec -T postgres pg_isready -U test -d testdb; do
    echo "等待 postgres..."
    sleep 1
done

until docker compose -f docker-compose.test.yml exec -T redis redis-cli ping | grep -q PONG; do
    echo "等待 redis..."
    sleep 1
done

echo "=== Runtime 就绪，运行测试 ==="
pytest tests/ -v --tb=short "$@"

echo "=== 测试完成，停止 Runtime ==="
docker compose -f docker-compose.test.yml down
```

### 9.3 禁止事项

- **禁止跳过 Runtime 直接声称"TDD 完成"**
- **禁止只跑单元测试就交付**
- **禁止 E2E 测试只覆盖正常路径**
- **默认要求测试可在本地或 CI 重复运行；若依赖共享环境、沙箱或云资源，必须显式说明前置条件、替代方案和不可控风险**

## 十、CI/CD 中的测试

### 10.1 GitHub Actions 示例

```yaml
# .github/workflows/test.yml

name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: testdb
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      
      redis:
        image: redis:7
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
          
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          pip install pytest pytest-cov pytest-asyncio
          
      - name: Run tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379/0
        run: |
          pytest tests/ -v --cov=src --cov-fail-under=60
          
      - name: Run E2E tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379/0
        run: |
          pytest tests/e2e/ -v
```

## 十一、参考

- `rules/common/testing.md` - 通用测试规范
- `rules/python/coding-style.md` - Python 编码规范
- `rules/common/ddd.md` - DDD 领域划分规范
- `skills/backender/python/testing.md` - pytest 高级模式
