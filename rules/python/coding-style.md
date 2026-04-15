# Python 编码风格

> 本文件继承 [company/coding-style.md](../company/coding-style.md)，包含 Python 特定内容。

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

## 参考

参见 skill: `python-patterns` 获取全面的 Python 习惯用法和模式。
