# 公司 Python 后端规范

适用于 Python 3.11+ 技术栈的企业级后端开发标准。

## 一、技术选型

### 核心框架

| 组件 | 版本 | 说明 |
|------|------|------|
| FastAPI | 0.109.x | API 框架 |
| Pydantic | 2.x | 数据验证 |
| SQLAlchemy | 2.x | ORM |
| Alembic | 1.13.x | 数据库迁移 |
| Uvicorn | 0.27.x | ASGI 服务器 |

### 工具库

| 库 | 版本 | 说明 |
|-----|------|------|
| httpx | 0.26.x | HTTP 客户端 |
| redis-py | 5.x | Redis 客户端 |
| python-jose | 3.3.x | JWT 处理 |
| passlib | 1.7.x | 密码加密 |

## 二、项目结构

```
project-name/
├── app/
│   ├── main.py                 # 应用入口
│   ├── config.py              # 配置管理
│   ├── api/v1/endpoints/     # API 路由
│   ├── core/
│   │   ├── security.py        # 安全相关
│   │   └── exceptions.py      # 异常定义
│   ├── models/                # SQLAlchemy 模型
│   ├── schemas/                # Pydantic 模型
│   ├── services/               # 业务逻辑
│   └── repositories/           # 数据访问
├── tests/
├── alembic/
├── pyproject.toml
└── uv.lock
```

## 三、编码规范

### 类型提示

```python
from typing import Annotated, Optional
from pydantic import BaseModel, Field

# 使用 Annotated 提供更多上下文
UserId = Annotated[int, Field(gt=0, description="用户ID")]

async def update_user(user_id: UserId, data: UpdateUserRequest) -> UserResponse:
    ...
```

### Pydantic 模型

```python
class CreateUserRequest(BaseModel):
    username: Annotated[str, Field(min_length=3, max_length=50)]
    email: Annotated[str, Field(email=True)]
    password: Annotated[str, Field(min_length=6, max_length=128)]
    role: Optional[UserRole] = UserRole.USER

    model_config = {"from_attributes": True}

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: UserRole
    created_at: datetime

class PaginatedResponse(BaseModel):
    data: list[UserResponse]
    page: int
    page_size: int
    total: int
    total_pages: int
```

### SQLAlchemy 模型

```python
class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
```

## 四、API 设计

### 路由定义

```python
router = APIRouter(prefix="/users", tags=["用户管理"])

@router.get("/", response_model=PaginatedResponse[UserResponse])
async def list_users(
    page: int = 1,
    page_size: int = 10,
    db: DBSession = Depends(),
    current_user: User = Depends(get_current_user),
) -> PaginatedResponse[UserResponse]:
    service = UserService(db)
    users, total = await service.get_users(page=page, page_size=page_size)
    return PaginatedResponse.create(data=[UserResponse.model_validate(u) for u in users], total=total, page=page, page_size=page_size)

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(request: CreateUserRequest, db: DBSession = Depends()) -> UserResponse:
    service = UserService(db)
    user = await service.create(request)
    return UserResponse.model_validate(user)
```

### 统一响应格式

```python
class APIResponse(BaseModel, Generic[T]):
    code: int = 0
    message: str = "success"
    data: Optional[T] = None
    timestamp: int

    @classmethod
    def success(cls, data: T) -> "APIResponse[T]":
        return cls(code=0, message="success", data=data, timestamp=int(time.time() * 1000))

    @classmethod
    def error(cls, code: int, message: str) -> "APIResponse":
        return cls(code=code, message=message, data=None, timestamp=int(time.time() * 1000))
```

## 五、异常处理

```python
class AppException(HTTPException):
    def __init__(self, code: int, message: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        self.code = code
        self.message = message
        super().__init__(status_code=status_code, detail=message)

class NotFoundException(AppException):
    def __init__(self, resource: str, identifier: str | int):
        super().__init__(code=40401, message=f"{resource} 不存在: {identifier}", status_code=status.HTTP_404_NOT_FOUND)
```

## 六、Redis 使用

```python
class CacheService:
    async def get(self, key: str) -> Optional[Any]:
        value = await self._client.get(key)
        if value:
            return json.loads(value)
        return None

    async def set(self, key: str, value: Any, expire: int = 3600) -> None:
        await self._client.setex(key, expire, json.dumps(value, default=str))
```
