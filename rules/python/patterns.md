# Python 模式

> 本文件继承 [common/patterns.md](../common/patterns.md)，包含 Python 特定内容。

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
