# Python 开发模式

Pythonic 惯用法和最佳实践，用于构建健壮、高效和可维护的应用程序。

## 核心原则

### 1. 可读性很重要

Python 优先考虑可读性。代码应该清晰易懂。

```python
# 好的：清晰可读
def get_active_users(users: list[User]) -> list[User]:
    """返回列表中的活跃用户。"""
    return [user for user in users if user.is_active]


# 差的：聪明但令人困惑
def get_active_users(u):
    return [x for x in u if x.a]
```

### 2. 显式优于隐式

避免魔法；要清楚你的代码在做什么。

```python
# 好的：显式配置
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

### 3. EAFP - 求原谅比求许可容易

Python 偏好异常处理而非条件检查。

```python
# 好的：EAFP 风格
def get_value(dictionary: dict, key: str) -> Any:
    try:
        return dictionary[key]
    except KeyError:
        return default_value
```

## 类型提示

### 基本类型注解

```python
from typing import Optional, List, Dict, Any

def process_user(
    user_id: str,
    data: Dict[str, Any],
    active: bool = True
) -> Optional[User]:
    """处理用户并返回更新后的 User 或 None。"""
    if not active:
        return None
    return User(user_id, data)
```

### 现代类型提示（Python 3.9+）

```python
# Python 3.9+ - 使用内置类型
def process_items(items: list[str]) -> dict[str, int]:
    return {item: len(item) for item in items}
```

### Protocol 鸭子类型

```python
from typing import Protocol

class Renderable(Protocol):
    def render(self) -> str:
        """将对象渲染为字符串。"""

def render_all(items: list[Renderable]) -> str:
    """渲染所有实现 Renderable 协议的项目。"""
    return "\n".join(item.render() for item in items)
```

## 错误处理模式

### 特定异常处理

```python
# 好的：捕获特定异常
def load_config(path: str) -> Config:
    try:
        with open(path) as f:
            return Config.from_json(f.read())
    except FileNotFoundError as e:
        raise ConfigError(f"配置文件未找到：{path}") from e
    except json.JSONDecodeError as e:
        raise ConfigError(f"配置中的 JSON 无效：{path}") from e

# 差的：裸 except
def load_config(path: str) -> Config:
    try:
        with open(path) as f:
            return Config.from_json(f.read())
    except:
        return None  # 静默失败！
```

### 自定义异常层次

```python
class AppError(Exception):
    """所有应用程序错误的基异常。"""
    pass

class ValidationError(AppError):
    """当输入验证失败时引发。"""
    pass

class NotFoundError(AppError):
    """当请求的资源未找到时引发。"""
    pass

def get_user(user_id: str) -> User:
    user = db.find_user(user_id)
    if not user:
        raise NotFoundError(f"用户未找到：{user_id}")
    return user
```

## 上下文管理器

### 资源管理

```python
# 好的：使用上下文管理器
def process_file(path: str) -> str:
    with open(path, 'r') as f:
        return f.read()
```

### 自定义上下文管理器

```python
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    """计时代码块的上下文管理器。"""
    start = time.perf_counter()
    yield
    elapsed = time.perf_counter() - start
    print(f"{name} 耗时 {elapsed:.4f} 秒")

# 使用示例
with timer("数据处理"):
    process_large_dataset()
```

## 数据类和命名元组

### 数据类

```python
from dataclasses import dataclass, field
from datetime import datetime

@dataclass
class User:
    """带有自动 __init__、__repr__ 和 __eq__ 的用户实体。"""
    id: str
    name: str
    email: str
    created_at: datetime = field(default_factory=datetime.now)
    is_active: bool = True
```

### 不可变数据类

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    """不可变的 2D 点。"""
    x: float
    y: float

    def distance(self, other: 'Point') -> float:
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5
```

## 装饰器

### 函数装饰器

```python
import functools
import time

def timer(func: Callable) -> Callable:
    """计时函数执行的装饰器。"""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} 耗时 {elapsed:.4f}s")
        return result
    return wrapper
```

## 并发模式

### 线程用于 I/O 密集型任务

```python
import concurrent.futures

def fetch_url(url: str) -> str:
    """获取 URL（I/O 密集型操作）。"""
    with urllib.request.urlopen(url) as response:
        return response.read().decode()

def fetch_all_urls(urls: list[str]) -> dict[str, str]:
    """使用线程并发获取多个 URL。"""
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        future_to_url = {executor.submit(fetch_url, url): url for url in urls}
        results = {}
        for future in concurrent.futures.as_completed(future_to_url):
            url = future_to_url[future]
            try:
                results[url] = future.result()
            except Exception as e:
                results[url] = f"错误：{e}"
    return results
```

### Async/Await 用于并发 I/O

```python
import asyncio

async def fetch_async(url: str) -> str:
    """异步获取 URL。"""
    async with aiohttp.ClientSession() as session:
        async with session.get(url) as response:
            return await response.text()

async def fetch_all(urls: list[str]) -> dict[str, str]:
    """并发获取多个 URL。"""
    tasks = [fetch_async(url) for url in urls]
    results = await asyncio.gather(*tasks, return_exceptions=True)
    return dict(zip(urls, results))
```

## 包组织

### 标准项目布局

```
myproject/
├── src/
│   └── mypackage/
│       ├── __init__.py
│       ├── main.py
│       ├── api/
│       ├── models/
│       └── utils/
├── tests/
├── pyproject.toml
└── README.md
```

### 导入顺序

```python
# 好的：导入顺序 - 标准库、第三方、本地
import os
import sys
from pathlib import Path

import requests
from fastapi import FastAPI

from mypackage.models import User
```

## 工具集成

```bash
# 代码格式化
black .
isort .

# 代码检查
ruff check .

# 类型检查
mypy .

# 测试
pytest --cov=mypackage

# 安全扫描
bandit -r .
```

## 反模式

```python
# 差的：可变默认参数
def append_to(item, items=[]):
    items.append(item)
    return items

# 好的：使用 None
def append_to(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

# 差的：裸 except
try:
    risky_operation()
except:
    pass

# 好的：特定异常
try:
    risky_operation()
except SpecificError as e:
    logger.error(f"操作失败：{e}")
```

**记住**：Python 代码应该可读、显式，遵循最小惊讶原则。有疑问时，优先考虑清晰而非聪明。
