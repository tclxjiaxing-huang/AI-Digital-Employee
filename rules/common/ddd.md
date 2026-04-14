# DDD 领域驱动设计规范

> 本文件为后端项目定义领域驱动设计的核心原则，适用于 Java / Python / Go 项目。

## 一、领域划分原则

### 1.1 识别领域信号

判断一个能力是否应成为独立领域：

| 信号 | 说明 | 示例 |
| ------ | ------ | ------ |
| **数据独立** | 有自己独立的实体和聚合根 | 订单领域有 Order 实体 |
| **业务内聚** | 高度相关的业务逻辑 | 支付、退款都在支付领域 |
| **独立演进** | 可以独立于其他领域迭代 | 用户域可单独升级认证 |
| **团队边界** | 符合团队组织结构 | 订单组负责订单域 |

### 1.2 领域 vs 模块

```text
领域（Domain）= 业务边界 + 数据边界
模块（Module）  = 技术分组 + 代码组织
```

- 一个领域可以包含多个模块
- 模块不能跨越领域边界

### 1.3 禁止跨领域直接引用

```text
❌ 禁止：直接引用其他领域的 application / repository / mapper / infrastructure 内部实现

✅ 正确：通过领域公开入口协作
Java    -> <ModuleName>Module / <ModuleName>Facade
Python  -> 模块根包 __init__.py 或 facade 文件
Go      -> module.go / exports.go 中导出的接口
```

## 二、领域目录结构

### 2.1 标准结构

```text
src/
├── modules/                      # 或 domains/
│   ├── tasks/                    # 任务领域
│   │   ├── index.md             # 模块索引，人和 AI 的统一入口
│   │   ├── interfaces.md        # 前端与第三方接口文档
│   │   ├── api/                 # 对外代码入口与契约
│   │   ├── application/         # 用例编排、事务边界
│   │   ├── domain/              # 聚合、实体、值对象、领域服务
│   │   ├── infrastructure/      # DB、MQ、缓存、三方适配
│   │   ├── tests/               # 模块内测试
│   │   └── SPEC.md              # 领域规格说明
│   │
│   └── projects/                # 项目领域
│       └── ...
│
└── shared/                       # 共享基础设施
    ├── errors/                  # 通用错误
    ├── events/                  # 通用事件
    └── middleware/              # 中间件
```

### 2.2 Java 项目结构

```text
src/main/java/com/company/
├── modules/
│   └── tasks/
│       ├── TaskModule.java              # 模块定义
│       ├── domain/
│       │   ├── Task.java                # 领域实体
│       │   └── TaskRepository.java      # 仓储接口
│       ├── application/
│       │   ├── TaskService.java         # 应用服务
│       │   └── dto/
│       │       ├── CreateTaskRequest.java
│       │       └── TaskResponse.java
│       ├── infrastructure/
│       │   └── persistence/
│       │       └── MyBatisTaskRepository.java
│       └── api/
│           └── TaskController.java
│
└── shared/
    └── exceptions/
        └── BusinessException.java
```

### 2.3 Python 项目结构

```text
src/
├── modules/
│   └── tasks/
│       ├── __init__.py         # 导出接口
│       ├── service.py          # 业务逻辑
│       ├── repository.py        # 数据访问
│       ├── types.py            # 类型定义
│       ├── errors.py           # 错误定义
│       ├── events.py           # 事件定义
│       └── tests/
│           ├── conftest.py
│           └── test_service.py
│
└── shared/
    ├── exceptions.py          # 通用异常
    └── events.py               # 通用事件
```

### 2.4 Go 项目结构

```text
internal/
├── modules/
│   └── tasks/
│       ├── module.go           # 模块定义
│       ├── domain.go           # 领域定义
│       ├── service.go          # 服务
│       ├── repository.go       # 仓储接口
│       ├── dto.go              # DTO
│       ├── errors.go           # 错误定义
│       ├── service_test.go     # 服务测试
│       └── repository_test.go  # 仓储测试
│
└── shared/
    └── errors/
        └── errors.go
```

## 三、模块入口规范

### 3.1 原则

- **模块索引**：每个领域必须有 `index.md` 作为统一说明入口
- **接口文档**：每个领域必须有 `interfaces.md`，记录与前端和第三方系统交互的完整契约
- **唯一出口**：每个领域必须有一个稳定的公开代码入口，外部只能从这里接入
- **完整文档**：`index.md` 与 `interfaces.md` 必须一起描述职责、对外能力、入口出口、依赖和关键约束
- **禁止内部泄漏**：禁止直接导出内部实现

### 3.1.1 `index.md` 必填项

- 模块职责与边界：负责什么，不负责什么
- 模块代码入口：Facade、Module、`__init__.py`、`exports.go` 等统一入口
- 模块统一出口：响应 DTO、领域事件、集成事件、外部适配器出口
- 公开方法清单：方法名、用途、输入、输出、错误、调用方
- 前端交互接口摘要：路径或主题、协议、用途、关联方法
- 第三方交互摘要：系统名称、方向、协议、拥有者适配器
- 依赖关系、热点文件以及 `interfaces.md` 的跳转说明

### 3.1.2 `interfaces.md` 必填项

- 文档范围、适用模块、变更说明
- 前端交互接口：路径、方法、鉴权、请求、响应、错误码、兼容性要求
- 第三方出站接口：供应商、端点或主题、鉴权、请求、响应、超时、重试、幂等要求
- 第三方入站接口：Webhook、回调、Consumer、事件 Schema、验签、去重要求
- 失败处理与回滚策略：降级、补偿、告警、人工介入点

### 3.1.3 文档先行规则

- 新增或修改模块公开能力、前端接口、第三方交互时，必须先更新 `index.md` 与 `interfaces.md`
- 文档未完成前，不进入实现、测试、联调和提测
- 代码评审必须检查文档与代码是否同步

### 3.2 Java 公开入口示例

```java
// TaskModule.java
public class TaskModule {
    
    public TaskService taskService(TaskRepository repository) {
        return new TaskServiceImpl(repository);
    }
    
    public TaskRepository taskRepository(DataSource dataSource) {
        return new MyBatisTaskRepository(dataSource);
    }
}
```

### 3.3 Python 公开入口示例

```python
# __init__.py
"""
任务领域

提供任务创建、查询、更新、删除等能力。

@example
    from modules.tasks import create_task, list_tasks
    
    task = await create_task("proj_1", {"title": "新任务"})
    tasks = await list_tasks("proj_1", {"status": "PENDING"})
"""

from .service import TaskService
from .repository import TaskRepository
from .types import (
    CreateTaskInput,
    UpdateTaskInput,
    Task,
    TaskStatus,
)
from .errors import TaskNotFoundError, ValidationError

__all__ = [
    "TaskService",
    "TaskRepository", 
    "create_task",
    "list_tasks",
    "update_task",
    "get_task_by_id",
    "CreateTaskInput",
    "UpdateTaskInput",
    "Task",
    "TaskStatus",
    "TaskNotFoundError",
    "ValidationError",
]
```

### 3.4 Go 公开入口示例

```go
// module.go
package tasks

// Module 提供任务领域的所有能力
type Module struct {
    Service   *TaskService
    Repository TaskRepository
}

// NewModule 创建任务领域模块
func NewModule(repo TaskRepository) *Module {
    return &Module{
        Service:   NewTaskService(repo),
        Repository: repo,
    }
}

// Export 导出接口，供其他领域使用
func (m *Module) Export() *TaskModule {
    return &TaskModule{
        CreateTask: m.Service.Create,
        GetTask:    m.Service.GetByID,
        ListTasks:  m.Service.List,
    }
}
```

## 四、领域交互规范

### 4.1 禁止直接引用

```text
❌ 错误：领域 A 直接引用领域 B 的 repository、mapper、service 实现

✅ 正确：领域 A 只依赖领域 B 的公开入口
Java    -> 依赖对方 Module / Facade 暴露的接口
Python  -> 从对方模块根包导出的公开符号进入
Go      -> 依赖对方导出的接口与 DTO
```

### 4.2 跨领域调用示例

```python
# 领域 A: orders（订单）
# 领域 B: payments（支付）

# orders/service.py
from modules.payments import PaymentService  # 通过模块公开入口

class OrderService:
    def __init__(self, payment_service: PaymentService):
        self.payment_service = payment_service
    
    async def create_order(self, order_data):
        # 创建订单后调用支付领域
        payment = await self.payment_service.create_payment(order_data)
        return {"order": ..., "payment": payment}
```

### 4.3 领域事件（跨域通信）

```python
# orders/events.py
from dataclasses import dataclass
from typing import Optional

@dataclass
class OrderCreatedEvent:
    order_id: str
    user_id: str
    total_amount: int
    timestamp: datetime

# orders/service.py
async def create_order(self, order_data):
    order = await self.repository.save(order_data)
    self.event_bus.publish(OrderCreatedEvent(
        order_id=order.id,
        user_id=order.user_id,
        total_amount=order.total_amount,
        timestamp=datetime.now()
    ))
    return order

# payments/listener.py（订阅事件）
@event_bus.subscribe(OrderCreatedEvent)
async def on_order_created(event: OrderCreatedEvent):
    await self.payment_service.process_payment(event)
```

## 五、仓储模式

### 5.1 仓储接口定义

```java
// Java
public interface TaskRepository {
    Optional<Task> findById(Long id);
    List<Task> findByProjectId(Long projectId);
    Task save(Task task);
    void deleteById(Long id);
}
```

```python
# Python
from typing import Protocol, Optional

class TaskRepository(Protocol):
    def find_by_id(self, task_id: str) -> Optional[Task]: ...
    def find_by_project_id(self, project_id: str) -> list[Task]: ...
    def save(self, task: Task) -> Task: ...
    def delete_by_id(self, task_id: str) -> None: ...
```

```go
// Go
type TaskRepository interface {
    FindByID(ctx context.Context, id string) (*Task, error)
    FindByProjectID(ctx context.Context, projectID string) ([]*Task, error)
    Create(ctx context.Context, task *Task) (*Task, error)
    Update(ctx context.Context, task *Task) (*Task, error)
    Delete(ctx context.Context, id string) error
}
```

### 5.2 禁止在 Service 层直接依赖持久化对象

```java
// ❌ 禁止：Service 直接使用 DO / Mapper
public class BadService {
    @Autowired
    private TaskMapper taskMapper;  // 错误：直接依赖持久化细节
    
    public TaskDO findById(Long id) {
        return taskMapper.selectById(id);  // 返回持久化对象
    }
}

// ✅ 正确：Service 使用领域模型，Repository 负责转换
public class GoodService {
    private final TaskRepository taskRepository;
    
    public Task findById(Long id) {  // 返回领域模型
        return taskRepository.findById(id);
    }
}
```

## 六、错误处理

### 6.1 领域错误定义

```python
# tasks/errors.py
class TaskError(Exception):
    """任务领域基础异常"""
    def __init__(self, message: str, code: str):
        super().__init__(message)
        self.code = code

class TaskNotFoundError(TaskError):
    """任务不存在"""
    def __init__(self, task_id: str):
        super().__init__(f"任务不存在: {task_id}", "TASK_NOT_FOUND")
        self.task_id = task_id

class ValidationError(TaskError):
    """参数校验失败"""
    def __init__(self, field: str, message: str):
        super().__init__(f"{field}: {message}", "VALIDATION_ERROR")
        self.field = field
```

```go
// tasks/errors.go
var (
    ErrTaskNotFound   = errors.New("task not found")
    ErrValidation     = errors.New("validation error")
)

type TaskError struct {
    Code    string
    Message string
    Field   string
}

func (e *TaskError) Error() string {
    return e.Message
}

func NewTaskNotFoundError(id string) *TaskError {
    return &TaskError{
        Code:    "TASK_NOT_FOUND",
        Message: fmt.Sprintf("task not found: %s", id),
    }
}
```

### 6.2 错误转换（边界层）

```java
// TaskController.java
@RestController
public class TaskController {
    
    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(TaskNotFoundException e) {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(new ErrorResponse("TASK_NOT_FOUND", e.getMessage()));
    }
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidation(ValidationException e) {
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(new ErrorResponse("VALIDATION_ERROR", e.getMessage()));
    }
}
```

## 七、测试隔离

### 7.1 单元测试

```python
# modules/tasks/tests/test_service.py

def test_create_task_success():
    """正常创建任务"""
    mock_repo = Mock(spec=TaskRepository)
    mock_repo.find_project_by_id.return_value = Project(id="proj_1")
    mock_repo.create.return_value = Task(id="task_1", title="Test")
    
    service = TaskService(mock_repo)
    result = service.create("proj_1", {"title": "Test"})
    
    assert result.id == "task_1"
```

### 7.2 集成测试

```python
# tests/integration/test_tasks.py

@pytest.mark.integration
async def test_create_and_retrieve_task():
    """端到端测试：创建并查询任务"""
    service = TaskService(real_repository)
    
    created = await service.create("proj_1", {"title": "Integration Test"})
    retrieved = await service.get_by_id(created.id)
    
    assert retrieved.title == "Integration Test"
```

## 八、禁止事项

### 8.1 跨领域禁止

- **禁止**绕过领域公开入口直接引用内部文件
- **禁止**在领域 A 中导入领域 B 的 repository、service、mapper、infrastructure 等内部模块
- **禁止**在领域内部使用其他领域的数据库表

### 8.2 架构禁止

- **禁止**在 Service 层直接使用 ORM Entity
- **禁止**领域之间形成循环依赖
- **禁止**在领域内直接实例化基础设施（应通过依赖注入）

### 8.3 实现禁止

- **禁止**领域内直接使用 `taskMapper`、SQLAlchemy Session、`gorm.DB` 等原始客户端
- **禁止**在领域内硬编码外部服务 URL
- **禁止**领域内直接处理跨领域事务

## 九、参考

- `rules/common/patterns.md` - 通用设计模式
- `rules/company/coding-style.md` - 公司编码规范
- `skills/backender/PLAN/architecture.md` - 后端架构设计规范
