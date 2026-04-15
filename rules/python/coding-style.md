# Python 编码风格

> 本文件继承 [../common/coding-style.md](../common/coding-style.md)，包含 Python 特定内容。

## 技术栈约束

### 核心框架

| 组件 | 版本 | 说明 |
|------|------|------|
| Python | 3.11+ | 主要版本 |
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

## 标准

- 遵循 **PEP 8** 约定
- 在所有函数签名上使用 **类型注解**

## 不可变性

优先使用不可变数据结构：

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class User:
    name: str
    email: str

from typing import NamedTuple

class Point(NamedTuple):
    x: float
    y: float
```

## 格式化

- **black** 用于代码格式化
- **isort** 用于导入排序
- **ruff** 用于代码检查

## 命名规范

- 模块和包：`snake_case`
- 类和异常：`PascalCase`
- 函数和方法：`snake_case`
- 常量：`UPPER_SNAKE_CASE`
- 类型别名：`PascalCase` 或带 `_T` 后缀

## 类型注解

始终使用类型注解提升代码可读性：

```python
from typing import Optional, List

def process_items(items: List[str], threshold: int) -> Optional[dict]:
    ...
```

## 错误处理

- 使用 `try/except` 处理特定异常类型
- 记录详细错误日志而非静默捕获
- 避免 bare `except` 子句

## Pydantic 模型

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
```

## SQLAlchemy 模型

```python
class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
```

## 参考

参见 skill: `python-patterns` 获取全面的 Python 习惯用法和模式。
