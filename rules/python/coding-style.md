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

## 适用策略

- **新项目默认**：本文件中的 Python 3.11+、FastAPI、Pydantic 2、SQLAlchemy 2、`httpx` 组合用于新服务或新模块初始化。
- **存量维护**：若项目已使用 Django、Flask、旧版 FastAPI、Pydantic 1、SQLAlchemy 1.4、`requests` 或其他既有库，普通功能开发默认跟随现状，不强制换栈。
- **迁移单列**：解释器升级、框架升级、Pydantic 1→2、SQLAlchemy 1.4→2、同步→异步切换都应作为显式迁移任务处理。

## 标准

- 遵循 **PEP 8** 约定
- 新代码与本次修改的公共 API 应优先补齐 **类型注解**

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

新代码与本次修改的公共 API 应尽量补齐类型注解；历史项目若暂未全面类型化，不要求一次性补齐全仓：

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

以下示例适用于当前模块使用 **Pydantic / FastAPI** 的场景；若项目使用 Django Forms / DRF Serializer / Marshmallow 或其他机制，普通功能开发应沿用现状。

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

以下示例适用于当前模块使用 **SQLAlchemy 2.x** 的场景；若项目仍在 SQLAlchemy 1.4、Django ORM 或其他持久化方案上，普通功能开发应跟随现状。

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
