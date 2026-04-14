# 后端 Skills 索引

> AI 数字员工后端 Skills 体系，按 MBC 方法论组织的完整规范索引。

## MBC 方法论映射

| MBC 环节 | 后端 Skills 定位 |
|----------|------------------|
| **Plan（计划）** | 技术选型、架构设计规范 |
| **Organize（组织）** | 项目结构、模块划分规范 |
| **Execute（执行）** | 编码规范、API 设计、数据库规范 |
| **Control（控制）** | CI/CD、代码审查、测试规范 |
| **Act（改善）** | 监控告警、复盘优化 |

---

## 目录结构

```
skills/
└── backender/                    # 后端公共规范（跨语言）
    │
    ├── INDEX.md                # 本文件
    │
    ├── PLAN/                   # 计划阶段
    │   ├── technology-stack.md # 技术选型规范
    │   └── architecture.md    # 架构设计规范（DDD 边界与单入口/单出口）
    │
    ├── ORGANIZE/              # 组织阶段
    │   └── project-structure.md # 项目目录结构
    │
    ├── EXECUTE/               # 执行阶段
    │   ├── SKILL.md           # API 设计规范
    │   └── database/          # 数据库规范
    │       ├── SKILL.md     # 数据库设计
    │       └── postgres.md  # PostgreSQL 模式
    │
    ├── CONTROL/               # 控制阶段
    │   ├── hooks.md           # CI/CD 规范
    │   └── testing/           # 测试规范（待补充）
    │
    ├── ACT/                   # 改善阶段
    │   ├── alerting.md        # 全链路告警机制
    │   ├── compliance.md     # 合规性评估
    │   └── postmortem.md     # 复盘优化规范（待补充）
    │
    ├── COMPANY/               # 企业规范
    │   ├── java.md           # Java 企业标准
    │   ├── python.md         # Python 企业标准
    │   └── golang.md        # Go 企业标准
    │
    ├── JAVA/                  # Java 技术栈
    │   ├── springboot/        # Spring Boot 深入
    │   │   ├── SKILL.md     # Spring Boot 模式
    │   │   ├── security.md  # 安全规范
    │   │   └── tdd.md      # TDD 开发
    │   ├── middleware.md     # 公司中间件接入
    │   └── alerting.md      # 监控告警
    │
    ├── PYTHON/               # Python 技术栈
    │   ├── fastapi.md       # FastAPI 异步
    │   ├── django/           # Django 模式
    │   └── alerting.md      # 监控告警
    │
    └── GOLANG/              # Go 技术栈
        ├── gin/SKILL.md     # Gin 框架
        ├── grpc.md          # gRPC 开发
        └── alerting.md      # 监控告警
│
├── JAVA-BACKEND/              # 一级：Java 快速入口
├── PYTHON-BACKEND/           # 一级：Python 快速入口
└── GOLANG-BACKEND/           # 一级：Go 快速入口
```

---

## 一级入口定位

| 一级目录 | 定位 | 职责 |
|----------|------|------|
| `JAVA-BACKEND/` | 快速入口 | 完整工作流教程，新人上手 |
| `PYTHON-BACKEND/` | 快速入口 | 完整工作流教程，新人上手 |
| `GOLANG-BACKEND/` | 快速入口 | 完整工作流教程，新人上手 |

---

## 二级规范定位（MBC 映射）

### Plan - 计划阶段

| 规范 | 文件 | 说明 |
| ---- | ---- | ---- |
| 技术选型 | `backender/PLAN/technology-stack.md` | 各语言技术栈约束 |
| 架构设计 | `backender/PLAN/architecture.md` | DDD 模块边界、单入口/单出口、AI 定位规范 |

### Organize - 组织阶段

| 规范 | 文件 | 说明 |
|------|------|------|
| 项目结构 | `backender/ORGANIZE/project-structure.md` | 目录划分规范 |

### Execute - 执行阶段

| 规范 | 文件 | 说明 |
|------|------|------|
| API 设计 | `backender/EXECUTE/SKILL.md` | RESTful 规范 |
| 数据库 | `backender/EXECUTE/database/SKILL.md` | 设计规范 |

### Control - 控制阶段

| 规范 | 文件 | 说明 |
|------|------|------|
| CI/CD | `backender/CONTROL/hooks.md` | 自动化验证 |

### Act - 改善阶段

| 规范 | 文件 | 说明 |
|------|------|------|
| 告警机制 | `backender/ACT/alerting.md` | 全链路告警 |
| 合规评估 | `backender/ACT/compliance.md` | Skill 质量评估 |

---

## 引用关系

### Java

```
JAVA-BACKEND/SKILL.md (快速入口)
│
├── rules/company/coding-style.md (编码基础)
├── rules/java/coding-style.md (Java 规范)
├── rules/java/testing.md (测试规范)
│
└── backender/
    ├── COMPANY/java.md (企业标准)
    ├── PLAN/technology-stack.md (技术选型)
    ├── ORGANIZE/project-structure.md (项目结构)
    ├── EXECUTE/
    │   ├── SKILL.md (API 设计)
    │   └── database/ (数据库)
    ├── CONTROL/hooks.md (CI/CD)
    └── JAVA/
        ├── springboot/SKILL.md (Spring Boot)
        ├── middleware.md (中间件)
        └── alerting.md (监控告警)
```

### Python

```
PYTHON-BACKEND/SKILL.md (快速入口)
│
├── rules/company/coding-style.md (编码基础)
├── rules/python/coding-style.md (Python 规范)
│
└── backender/
    ├── COMPANY/python.md (企业标准)
    ├── PLAN/technology-stack.md (技术选型)
    ├── EXECUTE/
    │   ├── SKILL.md (API 设计)
    │   └── database/ (数据库)
    └── PYTHON/
        ├── fastapi.md (FastAPI)
        └── alerting.md (监控告警)
```

### Go

```
GOLANG-BACKEND/SKILL.md (快速入口)
│
├── rules/company/coding-style.md (编码基础)
├── rules/golang/coding-style.md (Go 规范)
│
└── backender/
    ├── COMPANY/golang.md (企业标准)
    ├── PLAN/technology-stack.md (技术选型)
    ├── EXECUTE/
    │   ├── SKILL.md (API 设计)
    │   └── database/ (数据库)
    └── GOLANG/
        ├── gin/SKILL.md (Gin)
        └── alerting.md (监控告警)
```

---

## Rules 引用

| 规范目录 | 定位 | 说明 |
|----------|------|------|
| `rules/company/` | 企业统一规范 | 所有技术栈共享 |
| `rules/java/` | Java 技术栈 | Java 特定规范 |
| `rules/python/` | Python 技术栈 | Python 特定规范 |
| `rules/golang/` | Go 技术栈 | Go 特定规范 |
| `rules/backend/` | 后端公共规范 | Git/CI 规范 |
| `rules/common/` | 通用规范 | Agent、代码审查等 |