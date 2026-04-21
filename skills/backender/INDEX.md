# 后端 Skills 索引

> AI 数字员工后端 Skills 体系索引。统一入口见 `skills/backender/SKILL.md`；本文档为可选导航，描述仓库中当前真实存在的文件和推荐加载顺序。

## 使用原则

- `rules/` 是最终裁决来源，`skills/` 是工作流和样例补充。
- 当 `skills/` 与 `rules/` 冲突时，按以下顺序处理：
  1. `rules/common/`
  2. `rules/backend/`
  3. 语言专属规则目录
  4. `skills/`
- Java 项目必须先经过 `rules/java/java.md` 的版本判断，再进入 `rules/java8/` 或 `rules/java17/`。
- 技术栈检测算法已内置于 `skills/backender/SKILL.md`，无需手动选择语言入口。

## 当前目录结构

```text
skills/backender/
├── SKILL.md                     # 统一入口：技术栈检测 + 路由 + 语言无关习惯
├── INDEX.md                     # 本文件：可选导航
├── database-postgres.md         # PostgreSQL 共享规范（Python / Go）
├── java/                        # Java 后端完整工作流
│   ├── SKILL.md                 # Java 版本路由入口
│   ├── java8/                   # Java 8 / 11 工作流
│   │   └── SKILL.md             # Java 8 后端工作流（Spring Boot 2.4.x）
│   ├── java17/                  # Java 17+ 工作流
│   │   ├── SKILL.md             # Java 17 后端工作流（Spring Boot 3.x）
│   │   └── coding-standards.md  # Java 17+ 编码规范补充
│   ├── project-structure.md     # Java 项目结构规范（共享）
│   ├── database.md              # Java 关系型数据库设计（MySQL / OceanBase / TiDB）
│   ├── alerting.md              # Java 监控告警（共享）
│   ├── middleware.md             # 中间件使用（共享）
│   ├── middleware/               # 中间件详细文档（共享）
│       ├── dal.md               # DAL 数据访问层
│       ├── mysql.md             # MySQL 连接
│       ├── redis.md             # Redis（公司缓存 / Redisson）
│       ├── turbomq.md           # TurboMQ 消息队列
│       ├── unified-config.md    # 统一配置中心（SDK + HTTP 直连）
│       └── elasticsearch.md     # Elasticsearch（默认 HTTP 直连）
│   └── springboot/              # Spring Boot 专项（共享）
│       ├── SKILL.md             # Spring Boot 进阶
│       ├── security.md          # 安全规范
│       └── tdd.md               # 测试驱动开发
├── python/                      # Python 后端完整工作流
│   ├── SKILL.md                 # Python 后端工作流主文件
│   ├── patterns.md              # Python 开发模式
│   ├── testing.md               # Python 测试模式
│   ├── project-structure.md     # Python 项目结构规范
│   ├── database.md              # Python PostgreSQL 接入与迁移
│   ├── alerting.md              # Python 监控告警
│   ├── fastapi.md               # FastAPI 专项
│   └── django/                  # Django 专项
└── golang/                      # Go 后端完整工作流
    ├── SKILL.md                 # Go 后端工作流主文件
    ├── patterns.md              # Go 开发模式
    ├── testing.md               # Go 测试模式
    ├── project-structure.md     # Go 项目结构规范
    ├── database.md              # Go PostgreSQL 接入与迁移
    ├── alerting.md              # Go 监控告警
    ├── grpc.md                  # gRPC 专项
    └── gin/                     # Gin 专项
```

## 快速入口

| 路径 | 定位 | 说明 |
| ---- | ---- | ---- |
| `skills/backender/SKILL.md` | 统一入口 | 技术栈检测 + 语言无关统一行为约束 + 路由 |
| `skills/backender/database-postgres.md` | PostgreSQL 共享 | Python / Go 共享 PostgreSQL 规范 |
| `skills/backender/java/SKILL.md` | Java 版本路由 | 检测版本后路由到 `java/java8/` 或 `java/java17/` |
| `skills/backender/java/java8/SKILL.md` | Java 8 入口 | Java 8 / Spring Boot 2.4.x 工作流 |
| `skills/backender/java/java17/SKILL.md` | Java 17 入口 | Java 17+ / Spring Boot 3.x 工作流 |
| `skills/backender/python/SKILL.md` | Python 入口 | Python 后端工作流与样例 |
| `skills/backender/golang/SKILL.md` | Go 入口 | Go 后端工作流与样例 |

## 语言子目录内容

### Java 加载顺序

| 文件 | 说明 |
| ---- | ---- |
| `java/SKILL.md` | Java 版本路由入口 |
| `java/java8/SKILL.md` | Java 8 后端工作流（Spring Boot 2.4.x） |
| `java/java17/SKILL.md` | Java 17 后端工作流（Spring Boot 3.x） |
| `java/java17/coding-standards.md` | Java 17+ 编码规范补充 |
| `java/project-structure.md` | Java 项目目录结构 + DDD 模块化 |
| `java/database.md` | Java 关系型数据库设计（MySQL / OceanBase / TiDB） |
| `java/alerting.md` | Java 监控告警 |
| `java/middleware.md` | 中间件总览（DAL / DSF / TurboMQ / Redisson / ES） |
| `java/middleware/*.md` | 各中间件详细接入（dal, mysql, redis, turbomq, unified-config, elasticsearch） |
| `java/springboot/` | Spring Boot 安全、TDD 专项；在 `java/SKILL.md` 之后按需加载 |

### Python 加载顺序

| 文件 | 说明 |
| ---- | ---- |
| `python/SKILL.md` | Python 后端工作流主文件 |
| `python/patterns.md` | Python 开发模式与最佳实践 |
| `python/testing.md` | pytest + TDD 测试策略 |
| `python/project-structure.md` | Python 项目目录结构 + DDD 模块化 |
| `python/database.md` | Python PostgreSQL 接入、连接池与 Alembic 迁移 |
| `python/alerting.md` | Python 监控告警 |
| `python/fastapi.md` | FastAPI 专项；在 `python/SKILL.md` 之后按需加载 |
| `python/django/` | Django 专项；在 `python/SKILL.md` 之后按需加载 |

### Go 加载顺序

| 文件 | 说明 |
| ---- | ---- |
| `golang/SKILL.md` | Go 后端工作流主文件 |
| `golang/patterns.md` | Go 开发模式与最佳实践 |
| `golang/testing.md` | Go 测试模式（表格驱动、TDD） |
| `golang/project-structure.md` | Go 项目目录结构 + DDD 模块化 |
| `golang/database.md` | Go PostgreSQL 接入、连接池与 SQL 迁移 |
| `golang/alerting.md` | Go 监控告警 |
| `golang/grpc.md` | gRPC 专项；在 `golang/SKILL.md` 之后按需加载 |
| `golang/gin/` | Gin 专项；在 `golang/SKILL.md` 之后按需加载 |

## 推荐加载顺序

### Java

```text
rules/common/*
→ rules/backend/*
→ skills/backender/SKILL.md（技术栈检测 + 语言无关习惯）
→ rules/java/java.md（版本检测）
→ rules/java8/* 或 rules/java17/*
→ skills/backender/java/SKILL.md（版本路由）
→ skills/backender/java/java8/SKILL.md 或 java17/SKILL.md
→ skills/backender/java/*（共享材料按需）
```

### Python

```text
rules/common/*
→ rules/backend/*
→ skills/backender/SKILL.md（技术栈检测 + 语言无关习惯）
→ rules/python/*
→ skills/backender/python/SKILL.md
→ skills/backender/database-postgres.md
→ skills/backender/python/*（按需）
```

### Go

```text
rules/common/*
→ rules/backend/*
→ skills/backender/SKILL.md（技术栈检测 + 语言无关习惯）
→ rules/golang/*
→ skills/backender/golang/SKILL.md
→ skills/backender/database-postgres.md
→ skills/backender/golang/*（按需）
```

## Rules 引用

| 规范目录 | 定位 | 说明 |
| ---------- | ---- | ---- |
| `rules/common/` | 通用后端原则 | API 契约、安全、测试、数据库、DDD、工作流 |
| `rules/backend/` | 后端公共规范 | Git 与 hooks 约束 |
| `rules/java/` | Java 入口 | Java 版本检测与加载顺序 |
| `rules/java8/` | Java 8 规范 | Java 8 / 11 项目使用 |
| `rules/java17/` | Java 17 规范 | Java 17+ 项目使用 |
| `rules/python/` | Python 规范 | Python 专属规范 |
| `rules/golang/` | Go 规范 | Go 专属规范 |
