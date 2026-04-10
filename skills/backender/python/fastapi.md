# Python FastAPI 异步开发

Python FastAPI 异步开发模式和最佳实践。

## 何时使用

- 构建 FastAPI 微服务
- 需要高并发的 API 开发
- 使用 SQLAlchemy 异步操作
- 集成 Redis 异步客户端

## 项目结构

```
src/
├── main.py              # 应用入口
├── config.py           # 配置
├── api/
│   └── v1/
│       ├── deps.py     # 依赖注入
│       └── endpoints/
│           └── users.py
├── core/
│   ├── security.py
│   └── exceptions.py
├── models/
├── schemas/
├── services/
├── repositories/
└── utils/
```

## 异步数据库

### SQLAlchemy 异步配置

```python
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base

Base = declarative_base()

engine = create_async_engine(
    "postgresql+asyncpg://user:pass@localhost/db",
    echo=True,
    pool_size=20,
    max_overflow=10,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)
```

### 异步仓储

```python
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

class UserRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, user_id: int) -> User | None:
        result = await self.session.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()

    async def create(self, user: User) -> User:
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def get_users(self, skip: int = 0, limit: int = 10) -> list[User]:
        result = await self.session.execute(
            select(User).offset(skip).limit(limit)
        )
        return list(result.scalars().all())
```

## 异步服务

```python
from typing import Optional

class UserService:
    def __init__(self, repo: UserRepository):
        self.repo = repo

    async def get_user(self, user_id: int) -> Optional[User]:
        return await self.repo.get_by_id(user_id)

    async def create_user(self, data: CreateUserRequest) -> User:
        # 检查重复
        existing = await self.repo.get_by_username(data.username)
        if existing:
            raise UserAlreadyExistsException()

        user = User(
            username=data.username,
            email=data.email,
            password_hash=hash_password(data.password),
        )
        return await self.repo.create(user)
```

## Pydantic 模型

```python
from datetime import datetime
from typing import Annotated
from pydantic import BaseModel, Field, EmailStr

class CreateUserRequest(BaseModel):
    username: Annotated[str, Field(min_length=3, max_length=50)]
    email: EmailStr
    password: Annotated[str, Field(min_length=6)]

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}

class PaginatedResponse(BaseModel):
    data: list[UserResponse]
    page: int
    page_size: int
    total: int
```

## API 路由

```python
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from app.schemas.user import CreateUserRequest, UserResponse
from app.services.user_service import UserService
from app.api.v1.deps import get_db, get_current_user

router = APIRouter(prefix="/users", tags=["用户管理"])

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    service = UserService(UserRepository(db))
    user = await service.get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    return UserResponse.model_validate(user)

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    request: CreateUserRequest,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    service = UserService(UserRepository(db))
    user = await service.create_user(request)
    return UserResponse.model_validate(user)
```

## 异步 Redis

```python
import redis.asyncio as redis

class CacheService:
    def __init__(self):
        self._client: redis.Redis | None = None

    async def connect(self) -> None:
        self._client = redis.from_url(
            "redis://localhost:6379/0",
            encoding="utf-8",
            decode_responses=True,
        )

    async def get(self, key: str) -> str | None:
        return await self._client.get(key)

    async def set(self, key: str, value: str, expire: int = 3600) -> None:
        await self._client.setex(key, expire, value)

    async def delete(self, key: str) -> None:
        await self._client.delete(key)
```

## 后台任务

```python
from fastapi import BackgroundTasks

def send_email(email: str, message: str):
    # 发送邮件逻辑
    pass

@router.post("/send-notification")
async def send_notification(
    email: str,
    background_tasks: BackgroundTasks,
):
    background_tasks.add_task(send_email, email, "Hello!")
    return {"message": "通知已加入队列"}
```

## 依赖注入

```python
from typing import Annotated, AsyncGenerator
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session

async def get_user_service(
    db: AsyncSession = Depends(get_db),
) -> UserService:
    return UserService(UserRepository(db))
```

## 并发控制

```python
import asyncio
from functools import Semaphore

semaphore = Semaphore(10)

async def fetch_data(url: str) -> dict:
    async with semaphore:
        async with httpx.AsyncClient() as client:
            response = await client.get(url)
            return response.json()
```

## 错误处理

```python
from fastapi import HTTPException, status

class AppException(Exception):
    def __init__(self, code: int, message: str):
        self.code = code
        self.message = message

@app.exception_handler(AppException)
async def app_exception_handler(request, exc: AppException):
    return JSONResponse(
        status_code=400,
        content={"code": exc.code, "message": exc.message}
    )
```
