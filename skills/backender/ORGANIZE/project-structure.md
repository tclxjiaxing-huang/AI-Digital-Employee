# 项目结构规范

> AI 数字员工后端项目目录结构标准

## 何时使用

- 创建新的后端项目
- 规范化现有项目结构
- 制定项目目录规范

---

## 标准项目结构

### Java 项目结构

```text
src/main/java/com/company/project/
├── Application.java              # 启动类
├── config/                      # 配置类
│   ├── RedissonConfig.java     # Redis 配置
│   └── WebMvcConfig.java       # Web 配置
├── controller/                  # 控制器层
├── service/                     # 服务接口
│   └── impl/                    # 服务实现
├── manager/                     # 外部服务调用
├── mapper/                      # MyBatis Mapper
├── entity/                      # 实体类（DO）
├── dto/                         # 数据传输对象
│   ├── request/                 # 请求 DTO
│   └── response/                # 响应 DTO
├── common/                      # 公共组件
│   ├── Result.java             # 统一响应
│   └── BaseDO.java             # 基础实体
└── exception/                   # 异常处理

src/main/resources/
├── mapper/                      # Mapper XML
│   ├── main/                    # 主库
│   ├── mainOceanBase/          # OceanBase
│   └── workOrderTidb/          # TiDB
└── application.yml
```

### Python 项目结构

```text
app/
├── main.py                      # 应用入口
├── config.py                    # 配置管理
├── api/
│   └── v1/
│       ├── deps.py             # 依赖注入
│       └── endpoints/          # API 路由
├── core/
│   ├── security.py             # 安全相关
│   └── exceptions.py          # 异常定义
├── models/                     # SQLAlchemy 模型
├── schemas/                    # Pydantic 模型
├── services/                   # 业务逻辑
├── repositories/               # 数据访问
└── utils/                     # 工具函数

tests/
alembic/
pyproject.toml
```

### Go 项目结构

```text
my-service/
├── cmd/server/
│   └── main.go                # 应用入口
├── internal/
│   ├── config/                # 配置
│   ├── handler/              # HTTP 处理器
│   ├── middleware/           # 中间件
│   ├── model/                # 数据模型
│   ├── repository/           # 数据访问
│   ├── service/              # 业务逻辑
│   └── dto/                 # 数据传输
├── pkg/
│   ├── database/            # 数据库连接
│   ├── redis/               # Redis 连接
│   └── response/             # 统一响应
└── config.yaml
```

## DDD 模块化结构

中大型后端项目不应只按 controller、service、repository 做纯技术分层，推荐先按业务模块划分，再在模块内部做 DDD 分层。

### 通用模块结构

```text
modules/
└── order/
    ├── index.md               # 模块索引，AI 与人工统一入口
    ├── interfaces.md          # 前端与第三方接口文档
    ├── api/                   # 模块对外入口、DTO、command、query
    ├── application/           # 用例编排、事务边界
    ├── domain/                # 聚合、实体、值对象、领域服务
    ├── infrastructure/        # 仓储实现、缓存、MQ、三方适配
    └── interfaces/            # HTTP、RPC、Job、Consumer 等适配层
```

### 模块设计约束

| 约束 | 说明 |
| ---- | ---- |
| 单入口 | 模块之间只能通过模块入口协作，不能直接调用内部实现 |
| 单出口 | 模块对外事件、能力暴露、状态变更应从统一出口发出 |
| 必有索引 | 每个模块根目录必须有 `index.md`，描述职责、入口、出口、公开方法、前端接口摘要、第三方交互摘要和热点文件 |
| 必有接口文档 | 每个模块根目录必须有 `interfaces.md`，描述前端与第三方系统交互的完整契约 |
| 文档先行 | 每次开发前先更新 `index.md` 与 `interfaces.md`，梳理清楚后再开始编码 |
| 边界清晰 | 模块内部细节不对外暴露，外部模块不能直接依赖 repository/entity/infra |

### 语言映射建议

| 语言 | 模块索引 | 对外代码入口 |
| ---- | -------- | -------------- |
| Java | `index.md` | `<ModuleName>Module.java` 或 `<ModuleName>Facade.java` |
| Python | `index.md` | `__init__.py` 或明确 facade 文件 |
| Go | `index.md` | `module.go` 或 `exports.go` |

### 模块文档要求

- `index.md` 负责提供模块总览，必须覆盖模块职责、对外代码入口、统一出口、公开方法以及前端和第三方交互摘要
- `interfaces.md` 负责提供完整接口契约，必须覆盖前端接口、第三方出站接口、第三方入站接口、错误码、鉴权、幂等、超时和重试策略
- `api/` 目录负责代码层契约，不能替代 `index.md` 和 `interfaces.md` 的文档职责
- 任何涉及公开方法、前端接口或第三方交互的需求，都必须先改文档再写代码

---

## 目录职责

| 目录 | 职责 |
| ------ | ------ |
| `controller/` | 接收请求，参数校验，调用 service |
| `service/` | 业务逻辑处理 |
| `repository/` / `mapper/` | 数据访问层 |
| `entity/` / `model/` | 数据模型 |
| `dto/` | 数据传输对象 |
| `common/` / `pkg/` | 公共组件 |

---

## 规范参考

- `skills/java-backend/SKILL.md` - Java 项目规范
- `skills/python-backend/SKILL.md` - Python 项目规范
- `skills/golang-backend/SKILL.md` - Go 项目规范
