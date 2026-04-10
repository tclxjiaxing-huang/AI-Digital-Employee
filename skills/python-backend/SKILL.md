# Python 后端开发 Skill

> AI 数字员工 - Python 后端服务开发工作流

## 何时使用

当你需要开发 Python 后端服务时使用此 Skill：
- 创建新的 Python 微服务
- 维护现有的 Python 系统
- 遵循企业 Python 规范进行开发

## 技术栈

- **Python 3.11+**
- **FastAPI** - API 框架
- **SQLAlchemy 2.x** - ORM
- **Pydantic 2.x** - 数据验证
- **PostgreSQL** - 主数据库
- **Redis** - 缓存

## 开发工作流

### 1. 项目结构

```
src/
├── main.py              # 应用入口
├── config.py           # 配置
├── api/
│   ├── __init__.py
│   └── v1/
│       ├── __init__.py
│       ├── deps.py     # 依赖注入
│       └── endpoints/
│           ├── users.py
│           └── orders.py
├── core/
│   ├── security.py
│   ├── exceptions.py
│   └── logging.py
├── models/
│   ├── user.py
│   └── base.py
├── schemas/
│   ├── user.py
│   └── common.py
├── services/
│   └── user_service.py
├── repositories/
│   └── user_repo.py
└── utils/
    └── helpers.py
```

### 2. 编码规范

#### 2.1 类型提示

```python
from typing import Annotated
from pydantic import BaseModel, Field

# 函数类型提示
def get_user_by_id(user_id: int) -> User | None:
    ...

# 使用 Annotated 提供更多上下文
UserId = Annotated[int, Field(gt=0, description="用户ID")]

async def update_user(user_id: UserId, data: UpdateUserRequest) -> UserResponse:
    ...
```

#### 2.2 Pydantic 模型

```python
from datetime import datetime
from pydantic import BaseModel, Field, EmailStr

# 请求模型
class CreateUserRequest(BaseModel):
    username: Annotated[str, Field(min_length=3, max_length=50)]
    email: EmailStr
    password: Annotated[str, Field(min_length=6)]

# 响应模型
class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    status: UserStatus
    created_at: datetime

    model_config = {"from_attributes": True}

# 分页响应
class PaginatedResponse(BaseModel):
    data: list[UserResponse]
    page: int
    page_size: int
    total: int
    total_pages: int
```

#### 2.3 SQLAlchemy 模型

```python
from datetime import datetime
from sqlalchemy import String, Integer, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True)
    email: Mapped[str] = mapped_column(String(100), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(20), default="ACTIVE")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
```

### 3. API 开发

#### 3.1 路由定义

```python
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.user import CreateUserRequest, UserResponse
from app.services.user_service import UserService
from app.api.v1.deps import get_current_user, DBSession

router = APIRouter(prefix="/users", tags=["用户管理"])


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    db: DBSession = Depends(),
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
    db: DBSession = Depends(),
) -> UserResponse:
    """创建用户"""
    service = UserService(db)

    # 检查重复
    if await service.get_by_username(request.username):
        raise HTTPException(status_code=400, detail="用户名已存在")

    user = await service.create(request)
    return UserResponse.model_validate(user)
```

#### 3.2 依赖注入

```python
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.security import get_current_user

# 类型别名
DBSession = AsyncGenerator[AsyncSession, None]

async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session


async def get_current_user_id() -> int:
    user = await get_current_user()
    return user.id
```

### 4. 服务层

```python
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.schemas.user import CreateUserRequest


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, user_id: int) -> User | None:
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()

    async def create(self, request: CreateUserRequest) -> User:
        user = User(
            username=request.username,
            email=request.email,
            password_hash=hash_password(request.password),
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
```

### 5. 异常处理

```python
from fastapi import HTTPException, status

class NotFoundException(HTTPException):
    def __init__(self, resource: str, identifier: str | int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{resource} 不存在: {identifier}"
        )


class ValidationException(HTTPException):
    def __init__(self, message: str):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )
```

### 6. Redis 缓存

```python
import json
from typing import Optional
import redis.asyncio as redis

class CacheService:
    def __init__(self):
        self._client: Optional[redis.Redis] = None

    async def get(self, key: str) -> Optional[dict]:
        value = await self._client.get(key)
        return json.loads(value) if value else None

    async def set(self, key: str, value: dict, expire: int = 3600) -> None:
        await self._client.setex(key, expire, json.dumps(value))

    async def delete(self, key: str) -> None:
        await self._client.delete(key)
```

### 7. 测试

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
        assert data["username"] == "testuser"
```

## 规范参考

- `rules/python/coding-style.md` - Python 编码规范
- `rules/python/testing.md` - 测试规范
- `rules/python/patterns.md` - 设计模式
- `rules/python/security.md` - 安全规范
