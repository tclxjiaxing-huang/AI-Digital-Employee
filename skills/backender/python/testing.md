# Python 测试模式

使用 pytest、TDD 方法论和最佳实践的综合 Python 测试策略。示例默认按常见 Python Web 服务展开；若项目已有同步/异步测试入口、Django TestCase 或其他测试基座，优先沿用现状。

## 测试驱动开发（TDD）

新项目和边界清晰模块优先遵循 TDD 循环；存量项目可先补特征测试或回归测试，再进入最小改动：

1. **RED**：为期望的行为编写失败的测试
2. **GREEN**：编写最小代码使测试通过
3. **REFACTOR**：在保持测试通过的同时改进代码

## 覆盖率要求

- **新项目目标**：可追求 80%+ 代码覆盖率
- **存量项目目标**：不强推全仓统一阈值，优先保证触达路径有回归保护且覆盖率不明显倒退
- **关键路径**：按风险优先补主路径和关键失败路径

```bash
pytest --cov=mypackage --cov-report=term-missing
```

## pytest 基础

### 基本断言

```python
# 相等
assert result == expected

# 异常测试（推荐方式）
with pytest.raises(ValueError, match="invalid input"):
    raise ValueError("invalid input provided")
```

## Fixtures

### 基本 Fixture

```python
@pytest.fixture
def sample_data():
    return {"name": "Alice", "age": 30}

def test_sample_data(sample_data):
    assert sample_data["name"] == "Alice"
```

### Fixture 作用域

```python
# 函数作用域（默认）- 每个测试运行一次
@pytest.fixture
def temp_file():
    with open("temp.txt", "w") as f:
        yield f

# 模块作用域 - 每个模块运行一次
@pytest.fixture(scope="module")
def module_db():
    db = Database(":memory:")
    yield db
    db.close()
```

## 参数化测试

```python
@pytest.mark.parametrize("input,expected", [
    ("hello", "HELLO"),
    ("world", "WORLD"),
])
def test_uppercase(input, expected):
    assert input.upper() == expected
```

## Mock 和 Patch

```python
from unittest.mock import patch, Mock

@patch("mypackage.external_api_call")
def test_with_mock(api_call_mock):
    api_call_mock.return_value = {"status": "success"}
    result = my_function()
    assert result["status"] == "success"
```

## 异步测试

```python
import pytest

@pytest.mark.asyncio
async def test_async_function():
    result = await async_add(2, 3)
    assert result == 5
```

## 测试目录结构

```
tests/
├── conftest.py                 # 共享 fixtures
├── unit/
│   ├── test_models.py
│   └── test_utils.py
├── integration/
│   └── test_api.py
└── e2e/
    └── test_user_flow.py
```

## 最佳实践

**做：**
- 遵循 TDD：先写测试
- 测试一件事：每个测试验证一个行为
- 使用描述性名称
- 使用 fixtures 消除重复
- Mock 外部依赖

**不做：**
- 测试实现：测试行为，而非内部
- 在测试中使用复杂条件
- 忽略测试失败
- 测试之间共享状态

**记住**：测试也是代码。保持它们干净、可读和可维护。好的测试 catch bugs；伟大的测试 prevent them。
