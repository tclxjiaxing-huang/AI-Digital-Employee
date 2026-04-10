# 项目结构规范

> AI 数字员工后端项目目录结构标准

## 何时使用

- 创建新的后端项目
- 规范化现有项目结构
- 制定项目目录规范

---

## 标准项目结构

### Java 项目结构

```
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

```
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

```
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

---

## 目录职责

| 目录 | 职责 |
|------|------|
| `controller/` | 接收请求，参数校验，调用 service |
| `service/` | 业务逻辑处理 |
| `repository/` / `mapper/` | 数据访问层 |
| `entity/` / `model/` | 数据模型 |
| `dto/` | 数据传输对象 |
| `common/` / `pkg/` | 公共组件 |

---

## 规范参考

- `skills/JAVA-BACKEND/SKILL.md` - Java 项目规范
- `skills/PYTHON-BACKEND/SKILL.md` - Python 项目规范
- `skills/GOLANG-BACKEND/SKILL.md` - Go 项目规范