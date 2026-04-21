# Python 后端开发 Skill

> AI 数字员工 - Python 后端服务开发工作流

## 何时使用

当你需要开发 Python 后端服务时使用此 Skill：

- 创建新的 Python 微服务
- 维护现有的 Python 系统（AI 模型服务、RAG 服务等）
- 遵循企业 Python 规范进行开发

## 技术栈

| 组件       | 版本    | 说明         |
| ---------- | ------- | ------------ |
| Python     | 3.11+   | 主要版本     |
| FastAPI    | 0.109.x | API 框架     |
| SQLAlchemy | 2.x     | ORM          |
| Pydantic   | 2.x     | 数据验证     |
| Uvicorn    | 0.27.x  | ASGI 服务器  |
| redis-py   | 5.x     | Redis 客户端 |
| httpx      | 0.26.x  | HTTP 客户端  |
| Alembic    | 1.13.x  | 数据库迁移   |

> 上表为 **新项目默认组合**。存量 Python 服务若已使用 Django、Flask、旧版 FastAPI、Pydantic 1、SQLAlchemy 1.4、`requests` 或同步风格代码，普通功能开发默认跟随现状，不强制换栈。
>
> 下文的目录、Pydantic、SQLAlchemy 2 和 `httpx` async 示例默认按 **FastAPI 异步栈** 展开。若当前项目是 Flask / Django / 同步服务，应保留现有路由、serializer / form、ORM 和 HTTP client，只继承参数校验、超时、错误处理、测试与文档这些通用原则。

---

## 一、项目结构

### 标准目录结构

> 以下目录结构用于 **新服务模板**。存量项目若已有 `src/`、`service/`、`views/`、`apps/` 或其他历史布局，普通功能开发应优先沿用原结构。

```
my-service/
├── app/
│   ├── main.py                 # 应用入口
│   ├── config.py              # 配置管理
│   ├── api/
│   │   ├── __init__.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── deps.py        # 依赖注入
│   │       └── endpoints/
│   │           ├── users.py
│   │           └── ai_chat.py  # AI 对话接口
│   ├── core/
│   │   ├── security.py        # 安全相关
│   │   ├── exceptions.py      # 异常定义
│   │   └── logging.py         # 日志配置
│   ├── models/                # SQLAlchemy 模型
│   ├── schemas/               # Pydantic 模型
│   ├── services/              # 业务逻辑
│   │   ├── user_service.py
│   │   └── llm_service.py     # LLM 调用服务
│   ├── repositories/          # 数据访问
│   └── utils/                 # 工具函数
├── tests/
├── alembic/                   # 数据库迁移
├── pyproject.toml
└── uv.lock
```

### pyproject.toml

```toml
[project]
name = "my-service"
version = "0.1.0"
requires-python = ">=3.11"

[tool.uv]
dev-dependencies = [
    "pytest>=8.0.0",
    "pytest-asyncio>=0.23.0",
    "httpx>=0.26.0",
]

[tool.ruff]
line-length = 120
target-version = "py311"

[tool.mypy]
python_version = "3.11"
strict = true
```

---

## 二、编码规范

### 2.1 类型提示

**新写函数和本次修改的公共 API 应优先补齐类型注解。** 存量项目若尚未全面类型化，不要求为了一个小需求一次补齐全仓。

```python
from typing import Optional
from datetime import datetime

# 新写函数和公共 API 优先补齐类型
def get_user_by_id(user_id: int) -> Optional[dict]:
    ...

# 类方法
class UserService:
    async def get_user(self, user_id: int) -> User:
        ...

    async def create_user(self, data: CreateUserRequest) -> User:
        ...

# 返回类型别名
UserId = int
PaginatedResult = dict[str, Any]
```

### 2.2 Pydantic 模型

**当模块使用 FastAPI / Pydantic 时，用于请求验证和响应序列化。** Flask / Django 存量项目沿用当前 serializer、form 或 schema 机制即可。

```python
from datetime import datetime
from typing import Optional
from enum import Enum
from pydantic import BaseModel, Field, EmailStr, ConfigDict

class UserStatusEnum(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    DELETED = "deleted"

# 创建请求
class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: UserStatusEnum = UserStatusEnum.ACTIVE

    model_config = {"str_strip_whitespace": True}

# 更新请求
class UpdateUserRequest(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    status: Optional[UserStatusEnum] = None

# 响应模型
class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    status: UserStatusEnum
    created_at: datetime

    model_config = {"from_attributes": True}

# 分页响应
class PaginatedResponse(BaseModel):
    data: list[UserResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
```

### 2.3 SQLAlchemy 模型

**当模块使用 SQLAlchemy 2.x 时，优先使用新式声明。** 若存量项目仍在 SQLAlchemy 1.4、Django ORM 或其他持久化方案上，普通功能开发应跟随现状。

```python
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, DateTime, Boolean, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime, onupdate=datetime.utcnow)
    is_deleted: Mapped[bool] = mapped_column(Boolean, default=False)

    __mapper_args__ = {"eager_defaults": True}
```

---

## 三、API 开发

### 3.1 路由定义

```python
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Query
from typing import Annotated
from app.schemas.user import CreateUserRequest, UserResponse, UpdateUserRequest, PaginatedResponse
from app.services.user_service import UserService
from app.api.v1.deps import get_db, get_current_user

router = APIRouter(prefix="/users", tags=["用户管理"])

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    """获取用户详情"""
    service = UserService(db)
    user = await service.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    return UserResponse.model_validate(user)

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    request: CreateUserRequest,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    """创建用户"""
    service = UserService(db)

    # 检查重复
    existing = await service.get_by_username(request.username)
    if existing:
        raise HTTPException(status_code=400, detail="用户名已存在")

    user = await service.create(request)
    return UserResponse.model_validate(user)

@router.get("/", response_model=PaginatedResponse)
async def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status_filter: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse:
    """用户列表"""
    service = UserService(db)
    users, total = await service.list(page=page, page_size=page_size, status=status_filter)
    return PaginatedResponse(
        data=[UserResponse.model_validate(u) for u in users],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size,
    )

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    request: UpdateUserRequest,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    """更新用户"""
    service = UserService(db)
    user = await service.update(user_id, request)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    return UserResponse.model_validate(user)
```

### 3.2 依赖注入

```python
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import sessionmaker

# 异步引擎
engine = create_async_engine(
    "postgresql+asyncpg://user:pass@localhost/db",
    echo=False,
    pool_size=20,
    max_overflow=10,
    pool_pre_ping=True,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """数据库会话依赖"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

async def get_current_user(
    token: str = Depends(get_token_from_header),
) -> User:
    """获取当前用户"""
    user = await verify_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="未授权")
    return user
```

### 3.3 统一响应

```python
from fastapi import Response
from fastapi.responses import JSONResponse
from typing import Any, Optional

class APIResponse:
    """统一响应封装"""

    @staticmethod
    def success(
        data: Any = None,
        message: str = "success",
        code: int = 0,
    ) -> JSONResponse:
        return JSONResponse(
            status_code=200,
            content={
                "code": code,
                "message": message,
                "data": data,
            }
        )

    @staticmethod
    def created(
        data: Any = None,
        message: str = "created",
    ) -> JSONResponse:
        return JSONResponse(
            status_code=201,
            content={
                "code": 0,
                "message": message,
                "data": data,
            }
        )

    @staticmethod
    def error(
        code: int,
        message: str,
        status_code: int = 400,
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status_code,
            content={
                "code": code,
                "message": message,
            }
        )
```

---

## 四、服务层

### 4.1 异步服务

```python
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.schemas.user import CreateUserRequest, UpdateUserRequest

class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, user_id: int) -> Optional[User]:
        result = await self.db.execute(
            select(User).where(User.id == user_id, User.is_deleted == False)
        )
        return result.scalar_one_or_none()

    async def get_by_username(self, username: str) -> Optional[User]:
        result = await self.db.execute(
            select(User).where(User.username == username)
        )
        return result.scalar_one_or_none()

    async def create(self, request: CreateUserRequest) -> User:
        user = User(
            username=request.username,
            email=request.email,
            password_hash=hash_password(request.password),
            status=request.role.value,
        )
        self.db.add(user)
        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def update(self, user_id: int, request: UpdateUserRequest) -> Optional[User]:
        user = await self.get_by_id(user_id)
        if not user:
            return None

        update_data = request.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if field == "status":
                value = value.value if hasattr(value, "value") else value
            setattr(user, field, value)

        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def list(
        self,
        page: int = 1,
        page_size: int = 10,
        status: Optional[str] = None,
    ) -> tuple[list[User], int]:
        # 计数
        count_query = select(func.count(User.id)).where(User.is_deleted == False)
        if status:
            count_query = count_query.where(User.status == status)
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        # 分页查询
        offset = (page - 1) * page_size
        query = select(User).where(User.is_deleted == False)
        if status:
            query = query.where(User.status == status)
        query = query.order_by(User.id.desc()).offset(offset).limit(page_size)

        result = await self.db.execute(query)
        users = list(result.scalars().all())

        return users, total
```

---

## 五、异常处理

### 5.1 自定义异常

```python
from fastapi import HTTPException, status

class AppException(Exception):
    """应用异常基类"""
    def __init__(self, code: int, message: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        self.code = code
        self.message = message
        self.status_code = status_code
        super().__init__(message)

class NotFoundException(AppException):
    """资源不存在"""
    def __init__(self, resource: str, identifier: str | int):
        super().__init__(
            code=40401,
            message=f"{resource} 不存在: {identifier}",
            status_code=status.HTTP_404_NOT_FOUND,
        )

class DuplicateException(AppException):
    """资源重复"""
    def __init__(self, resource: str, field: str):
        super().__init__(
            code=40901,
            message=f"{resource} 已存在: {field}",
            status_code=status.HTTP_409_CONFLICT,
        )

class UnauthorizedException(AppException):
    """未授权"""
    def __init__(self, message: str = "未授权"):
        super().__init__(
            code=40101,
            message=message,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )
```

### 5.2 全局异常处理

```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI()

@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "code": exc.code,
            "message": exc.message,
        }
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "code": 50000,
            "message": "Internal server error",
        }
    )
```

---

## 六、Redis 缓存

### 6.1 异步 Redis 客户端

```python
import json
from typing import Any, Optional
from datetime import timedelta
import redis.asyncio as redis

class CacheService:
    def __init__(self):
        self._client: Optional[redis.Redis] = None

    async def connect(self) -> None:
        self._client = redis.from_url(
            "redis://127.0.0.1:6379/0",
            encoding="utf-8",
            decode_responses=True,
            max_connections=64,
        )

    async def close(self) -> None:
        if self._client:
            await self._client.close()

    async def get(self, key: str) -> Optional[Any]:
        value = await self._client.get(key)
        if value:
            return json.loads(value)
        return None

    async def set(
        self,
        key: str,
        value: Any,
        expire: int | timedelta = 3600,
    ) -> None:
        if isinstance(value, (dict, list)):
            value = json.dumps(value, default=str)
        await self._client.setex(key, expire, value)

    async def delete(self, key: str) -> None:
        await self._client.delete(key)

    async def exists(self, key: str) -> bool:
        return await self._client.exists(key) > 0

    async def get_user_cache(self, user_id: int) -> Optional[dict]:
        return await self.get(f"user:{user_id}")

    async def set_user_cache(self, user_id: int, user_data: dict) -> None:
        await self.set(f"user:{user_id}", user_data, expire=3600)
```

### 6.2 分布式锁

```python
import asyncio
from contextlib import asynccontextmanager
from typing import Optional

class DistributedLock:
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client

    @asynccontextmanager
    async def lock(self, key: str, timeout: int = 30):
        """分布式锁上下文管理器"""
        lock_key = f"lock:{key}"
        lock_value = f"{asyncio.current_task().get_name()}"

        acquired = await self.redis.set(lock_key, lock_value, nx=True, ex=timeout)
        if not acquired:
            raise RuntimeError(f"Failed to acquire lock: {key}")

        try:
            yield
        finally:
            # 只释放自己的锁
            current_value = await self.redis.get(lock_key)
            if current_value == lock_value:
                await self.redis.delete(lock_key)

# 使用示例
async def process_order(order_id: str):
    async with DistributedLock(redis_client).lock(f"order:{order_id}"):
        # 处理订单
        await do_process_order(order_id)
```

---

## 七、AI 服务集成

### 7.1 LLM 调用服务

> 以下示例适用于 **异步 Python 服务**。若当前模块是同步 Flask / Django 服务，可继续使用同步 `httpx` / `requests` 或项目既有 SDK，但仍需满足超时、重试、幂等、错误映射和配置来源这些统一要求。

```python
import httpx
from typing import AsyncGenerator
from app.config import settings

class LLMService:
    def __init__(self):
        self.api_key = settings.LLM_API_KEY
        self.base_url = settings.LLM_BASE_URL

    async def chat(
        self,
        messages: list[dict],
        model: str = "gpt-4",
        temperature: float = 0.7,
        max_tokens: int = 2000,
    ) -> str:
        """同步对话"""
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                }
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def stream_chat(
        self,
        messages: list[dict],
        model: str = "gpt-4",
    ) -> AsyncGenerator[str, None]:
        """流式对话"""
        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": messages,
                    "stream": True,
                }
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]
                        if data == "[DONE]":
                            break
                        chunk = json.loads(data)
                        content = chunk["choices"][0]["delta"].get("content", "")
                        if content:
                            yield content
```

### 7.2 RAG 服务化

```python
from typing import Optional

class RAGService:
    """检索增强生成服务"""

    def __init__(self, llm_service: LLMService, vector_store: VectorStore):
        self.llm = llm_service
        self.vector_store = vector_store

    async def query(
        self,
        question: str,
        top_k: int = 5,
        filter_tags: Optional[list[str]] = None,
    ) -> dict:
        """RAG 查询"""
        # 1. 向量化问题
        question_embedding = await self.vector_store.embed(question)

        # 2. 检索相关文档
        docs = await self.vector_store.search(
            embedding=question_embedding,
            top_k=top_k,
            filter_tags=filter_tags,
        )

        # 3. 构建上下文
        context = "\n\n".join([doc.content for doc in docs])

        # 4. 构建 prompt
        prompt = f"""基于以下上下文回答问题。如果上下文中没有相关信息，请说明无法回答。

上下文:
{context}

问题: {question}
"""

        # 5. 调用 LLM
        answer = await self.llm.chat(
            messages=[{"role": "user", "content": prompt}],
        )

        return {
            "answer": answer,
            "sources": [{"id": doc.id, "score": doc.score} for doc in docs],
        }
```

---

## 八、日志规范

```python
import logging
from typing import Optional

# 配置日志
def setup_logging(level: str = "INFO"):
    logging.basicConfig(
        level=getattr(logging, level.upper()),
        format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    )

logger = logging.getLogger(__name__)

# 使用示例
async def create_user(request: CreateUserRequest):
    logger.info(f"创建用户: username={request.username}")

    try:
        user = await user_service.create(request)
        logger.info(f"创建用户成功: id={user.id}")
        return user
    except DuplicateException as e:
        logger.warning(f"用户名重复: username={request.username}")
        raise
    except Exception as e:
        logger.error(f"创建用户失败: username={request.username}", exc_info=True)
        raise
```

---

## 九、测试规范

```python
import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_create_user():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as client:
        response = await client.post(
            "/api/v1/users/",
            json={
                "username": "testuser",
                "email": "test@example.com",
                "password": "password123"
            }
        )
        assert response.status_code == 201
        data = response.json()
        assert data["data"]["username"] == "testuser"

@pytest.mark.asyncio
async def test_list_users():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as client:
        response = await client.get("/api/v1/users/?page=1&page_size=10")
        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert "total" in data
```

---

## 十、检查清单

| 检查项         | 说明                        | 状态 |
| -------------- | --------------------------- | ---- |
| 类型提示       | 新代码与公共 API 优先补齐类型注解 | ⬜   |
| 请求校验       | 沿用当前框架校验机制（Pydantic / Serializer / Form） | ⬜   |
| IO 风格        | 沿用模块现有 sync / async 风格，不混用 | ⬜   |
| ORM            | 沿用当前 ORM 版本与声明方式 | ⬜   |
| 错误处理       | 自定义异常 + 全局处理       | ⬜   |
| 日志           | 结构化日志                  | ⬜   |
| pytest         | 单元 / 回归 / 冒烟测试覆盖  | ⬜   |

---

## 规范参考

- `skills/backender/python/fastapi.md` - FastAPI 异步深入
- `skills/backender/python/django/SKILL.md` - Django 模式
- `skills/backender/python/alerting.md` - 监控告警
- `skills/backender/python/project-structure.md` - 项目结构规范
- `skills/backender/database-postgres.md` - PostgreSQL 共享规范
- `skills/backender/python/database.md` - Python PostgreSQL 接入与迁移
- `rules/python/coding-style.md` - Python 编码规范
- `rules/python/testing.md` - 测试规范
- `rules/python/security.md` - 安全规范
