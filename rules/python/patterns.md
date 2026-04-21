# Python 模式

> 本文件继承 [../common/patterns.md](../common/patterns.md)，包含 Python 常见设计模式。项目结构与 API 示例默认按 FastAPI / Pydantic 风格展开；若项目已使用 Django、Flask 或其他框架，普通功能开发应沿用现状。

## 项目结构

> 以下结构示例更适合作为 **新项目 / 新模块模板**；存量项目优先沿用现有目录布局。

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

## Protocol（鸭子类型）

```python
from typing import Protocol

class Repository(Protocol):
    def find_by_id(self, id: str) -> dict | None: ...
    def save(self, entity: dict) -> dict: ...
```

## Dataclasses 作为 DTO

```python
from dataclasses import dataclass

@dataclass
class CreateUserRequest:
    name: str
    email: str
    age: int | None = None
```

## 上下文管理器和生成器

- 使用上下文管理器（`with` 语句）进行资源管理
- 使用生成器进行惰性求值和内存高效迭代

```python
# 上下文管理器
class DatabaseConnection:
    def __enter__(self):
        self.conn = create_connection()
        return self.conn

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.conn.close()

# 生成器
def fetch_pages(url: str):
    page = 1
    while True:
        response = fetch(f"{url}?page={page}")
        if not response:
            break
        yield response
        page += 1
```

## 数据类不可变性

```python
from dataclasses import dataclass
from typing import Final

@dataclass(frozen=True)
class Config:
    timeout: Final[int] = 30
    retries: Final[int] = 3
```

## 参考

参见 skill: `python-patterns` 获取全面的模式，包括装饰器、并发和包组织。

## API 设计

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

## 异常处理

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

## Redis 使用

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
