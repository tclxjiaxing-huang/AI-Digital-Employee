# Python 测试

> 本文件继承 [common/testing.md](../common/testing.md)，包含 Python 特定内容。

## 框架

使用 **pytest** 作为测试框架。

## 覆盖率

```bash
pytest --cov=src --cov-report=term-missing
```

## 测试组织

使用 `pytest.mark` 进行测试分类：

```python
import pytest

@pytest.mark.unit
def test_calculate_total():
    ...

@pytest.mark.integration
def test_database_connection():
    ...
```

## Fixture 模式

```python
import pytest
from app.database import TestDatabase

@pytest.fixture
def test_db():
    db = TestDatabase()
    yield db
    db.cleanup()
```

## Mock 和 Patch

```python
from unittest.mock import Mock, patch

def test_user_service():
    with patch("app.services.user_repo") as mock_repo:
        mock_repo.find_by_id.return_value = {"id": 1, "name": "test"}
        service = UserService(mock_repo)
        result = service.get_user(1)
        assert result["name"] == "test"
```

## 参考

参见 skill: `python-testing` 获取详细的 pytest 模式和 fixtures。
