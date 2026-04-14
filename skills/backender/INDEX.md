# 后端 Skills 索引

> AI 数字员工后端 Skills 体系索引。本文档只描述仓库中当前真实存在的文件和推荐加载顺序。

## 使用原则

- `rules/` 是最终裁决来源，`skills/` 是工作流和样例补充。
- 当 `skills/` 与 `rules/` 冲突时，按以下顺序处理：
  1. `rules/company/`
  2. `rules/common/`
  3. `rules/backend/`
  4. 语言专属规则目录
  5. `skills/`
- Java 项目必须先经过 `rules/java/java.md` 的版本判断，再进入 `rules/java8/` 或 `rules/java17/`。

## MBC 方法论映射

| MBC 环节 | 当前落点 |
|----------|----------|
| Plan（计划） | 技术选型、架构设计 |
| Organize（组织） | 项目结构 |
| Execute（执行） | API 与数据库规范 |
| Control（控制） | 代码审查；测试目录已预留 |
| Act（改善） | 当前收敛在语言专项告警文档中，无独立 `ACT/` 目录 |

## 当前目录结构

```
skills/
├── backender/
│   ├── INDEX.md
│   ├── PLAN/
│   │   ├── architecture.md
│   │   └── technology-stack.md
│   ├── ORGANIZE/
│   │   └── project-structure.md
│   ├── EXECUTE/
│   │   ├── SKILL.md
│   │   └── database/
│   │       ├── SKILL.md
│   │       └── postgres.md
│   ├── CONTROL/
│   │   ├── codereviewer/
│   │   │   └── SKILL.md
│   │   └── testing/             # 当前为空，预留目录
│   ├── company/
│   │   ├── golang.md
│   │   ├── java.md
│   │   └── python.md
│   ├── golang/
│   │   ├── alerting.md
│   │   ├── grpc.md
│   │   └── gin/
│   │       └── SKILL.md
│   ├── java/
│   │   ├── alerting.md
│   │   ├── middleware.md
│   │   └── springboot/
│   │       ├── SKILL.md
│   │       ├── security.md
│   │       └── tdd.md
│   └── python/
│       ├── alerting.md
│       ├── fastapi.md
│       └── django/
│           └── SKILL.md
├── golang-backend/
│   └── SKILL.md
├── java-backend/
│   └── SKILL.md
└── python-backend/
    └── SKILL.md
```

## 快速入口

| 路径 | 定位 | 说明 |
|------|------|------|
| `skills/java-backend/SKILL.md` | Java 快速入口 | Java 后端工作流与样例；版本裁决仍以 `rules/java/java.md` 为准 |
| `skills/python-backend/SKILL.md` | Python 快速入口 | Python 后端工作流与样例 |
| `skills/golang-backend/SKILL.md` | Go 快速入口 | Go 后端工作流与样例 |

## 二级规范定位

### Plan

| 规范 | 文件 | 说明 |
|------|------|------|
| 技术选型 | `backender/PLAN/technology-stack.md` | 各语言技术栈约束 |
| 架构设计 | `backender/PLAN/architecture.md` | DDD 边界、模块划分、单入口约束 |

### Organize

| 规范 | 文件 | 说明 |
|------|------|------|
| 项目结构 | `backender/ORGANIZE/project-structure.md` | 目录划分规范 |

### Execute

| 规范 | 文件 | 说明 |
|------|------|------|
| API 设计 | `backender/EXECUTE/SKILL.md` | API 设计模式与 REST 约定 |
| 数据库设计 | `backender/EXECUTE/database/SKILL.md` | 通用数据库设计 |
| PostgreSQL 补充 | `backender/EXECUTE/database/postgres.md` | PostgreSQL 专项模式 |

### Control

| 规范 | 文件 | 说明 |
|------|------|------|
| 代码审查 | `backender/CONTROL/codereviewer/SKILL.md` | Java、Python、Go 后端审查清单 |
| 测试目录 | `backender/CONTROL/testing/` | 当前为空，后续补充专门测试 skill |

### Act

| 规范 | 文件 | 说明 |
|------|------|------|
| Java 告警 | `backender/java/alerting.md` | Java 监控告警 |
| Python 告警 | `backender/python/alerting.md` | Python 监控告警 |
| Go 告警 | `backender/golang/alerting.md` | Go 监控告警 |

## 推荐加载顺序

### Java

```
rules/company/*
→ rules/common/*
→ rules/backend/*
→ rules/java/java.md
→ rules/java8/* 或 rules/java17/*
→ skills/backender/PLAN/*
→ skills/backender/ORGANIZE/*
→ skills/backender/EXECUTE/*
→ skills/backender/java/*
→ skills/java-backend/SKILL.md
```

### Python

```
rules/company/*
→ rules/common/*
→ rules/backend/*
→ rules/python/*
→ skills/backender/PLAN/*
→ skills/backender/ORGANIZE/*
→ skills/backender/EXECUTE/*
→ skills/backender/python/*
→ skills/python-backend/SKILL.md
```

### Go

```
rules/company/*
→ rules/common/*
→ rules/backend/*
→ rules/golang/*
→ skills/backender/PLAN/*
→ skills/backender/ORGANIZE/*
→ skills/backender/EXECUTE/*
→ skills/backender/golang/*
→ skills/golang-backend/SKILL.md
```

## Rules 引用

| 规范目录 | 定位 | 说明 |
|----------|------|------|
| `rules/company/` | 企业统一规范 | 编码风格、API 契约 |
| `rules/common/` | 通用后端原则 | 安全、测试、数据库、DDD、工作流 |
| `rules/backend/` | 后端公共规范 | Git 与 hooks 约束 |
| `rules/java/` | Java 入口 | Java 版本检测与加载顺序 |
| `rules/java8/` | Java 8 规范 | Java 8 / 11 项目使用 |
| `rules/java17/` | Java 17 规范 | Java 17+ 项目使用 |
| `rules/python/` | Python 规范 | Python 专属规范 |
| `rules/golang/` | Go 规范 | Go 专属规范 |