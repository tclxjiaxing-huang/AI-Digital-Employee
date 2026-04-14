# Python 测试规范

> 本文件继承 [company/coding-style.md](../company/coding-style.md)，包含 Python 特定测试规范。

## 一、测试框架

| 类型 | 框架 | 用途 |
|------|------|------|
| 单元测试 | **pytest** | 业务逻辑测试 |
| Mock | **pytest-mock** / `unittest.mock` | 依赖模拟 |
| 覆盖率 | **pytest-cov** | 覆盖率报告 |
| 参数化 | **pytest.mark.parametrize** | 多场景测试 |

### 安装依赖

```bash
pip install pytest pytest-mock pytest-cov
```

## 二、测试组织

### 2.1 目录结构

```
src/
├── modules/
│   └── tasks/
│       ├── __init__.py
│       ├── service.py
│       ├── repository.py
│       └── __tests__/
│           ├── __init__.py
│           ├── conftest.py          # 共享 fixtures
│           ├── test_service.py      # Service 层测试
│           └── test_repository.py   # Repository 层测试
└── tests/
    └── integration/                  # 集成测试
```

### 2.2 命名规范

```python
# 文件: test_<模块名>.py
# 类名: Test<ClassName>
# 函数名: test_<场景>_<预期结果>

def test_create_task_success():
    """创建任务成功"""
    pass

def test_create_task_with_empty_title_raises_validation_error():
    """空标题创建任务抛出验证错误"""
    pass
```

## 三、Fixture 规范

### 3.1 共享 Fixture（conftest.py）

```python
# src/modules/tasks/__tests__/conftest.py

import pytest
from unittest.mock import Mock, MagicMock
from tasks.service import TaskService
from tasks.repository import TaskRepository

@pytest.fixture
def mock_repository():
    """模拟仓储层"""
    return Mock(spec=TaskRepository)

@pytest.fixture
def task_service(mock_repository):
    """任务服务实例"""
    return TaskService(repository=mock_repository)

@pytest.fixture
def sample_task_data():
    """示例任务数据"""
    return {
        "id": "task_001",
        "title": "测试任务",
        "status": "PENDING",
        "project_id": "proj_001",
    }
```

### 3.2 Fixture 使用示例

```python
# src/modules/tasks/__tests__/test_service.py

import pytest
from tasks.service import TaskService, ValidationError, NotFoundError

class TestTaskService:

    def test_create_task_success(self, task_service, mock_repository, sample_task_data):
        """正常创建任务"""
        # Given
        mock_repository.create.return_value = sample_task_data
        input_data = {"title": "测试任务", "assigned_role": "DEVELOPER"}

        # When
        result = task_service.create("proj_001", input_data)

        # Then
        assert result["title"] == "测试任务"
        assert result["status"] == "PENDING"
        mock_repository.create.assert_called_once()

    def test_create_task_with_empty_title_raises_validation_error(
        self, task_service, mock_repository
    ):
        """空标题创建任务抛出验证错误"""
        # Given
        input_data = {"title": "", "assigned_role": "DEVELOPER"}

        # When / Then
        with pytest.raises(ValidationError) as exc_info:
            task_service.create("proj_001", input_data)
        
        assert "标题不能为空" in str(exc_info.value)

    def test_create_task_project_not_found_raises_not_found_error(
        self, task_service, mock_repository
    ):
        """项目不存在时抛出未找到错误"""
        # Given
        mock_repository.find_project_by_id.return_value = None
        input_data = {"title": "测试任务", "assigned_role": "DEVELOPER"}

        # When / Then
        with pytest.raises(NotFoundError) as exc_info:
            task_service.create("nonexistent", input_data)
        
        assert "项目不存在" in str(exc_info.value)
```

## 四、参数化测试

```python
import pytest
from tasks.service import TaskService

class TestTaskValidation:

    @pytest.mark.parametrize("title,expected_error", [
        ("", "标题不能为空"),
        ("a" * 101, "标题长度不能超过100字符"),
        ("   ", "标题不能为空或纯空格"),
    ])
    def test_create_task_validation_errors(self, task_service, title, expected_error):
        """参数化测试：各种验证错误"""
        input_data = {"title": title, "assigned_role": "DEVELOPER"}
        
        with pytest.raises(ValidationError) as exc_info:
            task_service.create("proj_001", input_data)
        
        assert expected_error in str(exc_info.value)
```

## 五、Mock 与 Patch

### 5.1 Mock 单个方法

```python
from unittest.mock import Mock, patch

def test_task_service_uses_cache(self):
    """测试服务使用缓存"""
    with patch("tasks.repository.TaskRepository.find_by_id") as mock_find:
        mock_find.return_value = {"id": "1", "title": "Cached Task"}
        
        result = self.service.get_task("1")
        
        assert result["title"] == "Cached Task"
        mock_find.assert_called_once_with("1")
```

### 5.2 Mock 多个依赖

```python
from unittest.mock import Mock, patch

def test_create_task_with_event_publish():
    """创建任务并发布事件"""
    with patch("tasks.repository.TaskRepository") as mock_repo, \
         patch("tasks.events.EventBus") as mock_bus:
        
        mock_repo_instance = Mock()
        mock_repo_instance.create.return_value = {"id": "1", "title": "Test"}
        mock_repo.return_value = mock_repo_instance
        
        service = TaskService(repository=mock_repo_instance, event_bus=mock_bus)
        result = service.create({"title": "Test"})
        
        assert result["id"] == "1"
        mock_bus.publish.assert_called_once()
```

## 六、集成测试

### 6.1 数据库集成测试

```python
# tests/integration/test_task_repository.py

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from tasks.repository import TaskRepository, Base

@pytest.fixture
def test_db():
    """测试数据库"""
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()

def test_save_and_find_by_id(test_db):
    """保存并查询任务"""
    repo = TaskRepository(session=test_db)
    
    task = {"title": "Test Task", "project_id": "proj_1"}
    saved = repo.save(task)
    
    found = repo.find_by_id(saved["id"])
    
    assert found is not None
    assert found["title"] == "Test Task"
```

### 6.2 pytest.ini 配置

```ini
# pytest.ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --cov=src --cov-report=term-missing
markers =
    unit: 单元测试
    integration: 集成测试
    slow: 慢速测试
```

## 七、覆盖率要求

### 7.1 覆盖率目标

| 层级 | 目标 | 说明 |
|------|------|------|
| Service 层 | 80%+ | 业务逻辑必须高覆盖 |
| Repository 层 | 70%+ | 数据访问逻辑 |
| 整体 | 60%+ | 全项目覆盖率 |

### 7.2 运行覆盖率

```bash
# 生成覆盖率报告
pytest --cov=src --cov-report=term-missing --cov-report=html

# 只统计业务逻辑
pytest --cov=src/modules --cov-fail-under=80
```

## 八、TDD 流程

### 8.1 测试先行

```python
# Step 1: 编写失败的测试（RED）
def test_create_task_returns_task_with_id():
    """创建任务返回带 ID 的任务"""
    service = TaskService(Mock())
    
    result = service.create({"title": "Test", "assigned_role": "DEV"})
    
    assert "id" in result
    assert result["title"] == "Test"

# Step 2: 实现最小代码（GREEN）
class TaskService:
    def create(self, input_data):
        return {"id": "1", **input_data}

# Step 3: 重构（REFACTOR）
# 保持测试通过，优化实现
```

### 8.2 禁止事项

- **禁止跳过测试直接实现功能**
- **禁止测试只覆盖正常路径**
- **禁止在测试中使用真实数据库（单元测试）**
- **禁止硬编码测试数据**

## 九、常见问题

### 9.1 Fixture 作用域

```python
@pytest.fixture(scope="function")  # 每个函数（默认）
@pytest.fixture(scope="class")      # 每个类
@pytest.fixture(scope="module")     # 每个模块
@pytest.fixture(scope="session")    # 整个测试会话
```

### 9.2 异步测试

```python
import pytest
import asyncio

@pytest.mark.asyncio
async def test_async_task_creation():
    """异步任务创建测试"""
    service = AsyncTaskService()
    result = await service.create({"title": "Async Task"})
    
    assert result["title"] == "Async Task"
```

## 十、参考

- `rules/common/testing.md` - 通用测试规范
- `rules/python/coding-style.md` - Python 编码规范
- `skills/python-testing/SKILL.md` - pytest 高级模式
