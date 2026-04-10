# 后端 Skills 索引

> 本文件建立 `skills/backender/` 二级目录与一级 Skills 的映射关系，消除冗余，明确职责分工。

## 目录结构

```
skills/
├── backender/                    # 后端公共规范（跨语言）
│   ├── INDEX.md                  # 本文件
│   ├── api/SKILL.md             # API 设计规范
│   ├── codereviewer/SKILL.md    # 代码审查规范
│   ├── company/                  # 企业规范
│   │   ├── java.md             # Java 企业标准
│   │   ├── python.md           # Python 企业标准
│   │   └── golang.md           # Go 企业标准
│   ├── database/                # 数据库规范
│   │   ├── SKILL.md            # 数据库设计
│   │   └── postgres.md         # PostgreSQL 模式
│   ├── compliance.md           # 合规性评估
│   ├── golang/                  # Go 技术栈
│   │   ├── gin/SKILL.md        # Gin 框架
│   │   ├── grpc.md             # gRPC 开发
│   │   └── alerting.md         # 监控告警
│   ├── java/                    # Java 技术栈
│   │   ├── springboot/         # Spring Boot
│   │   │   ├── SKILL.md       # Spring Boot 模式
│   │   │   ├── security.md    # Spring Security
│   │   │   └── tdd.md         # TDD
│   │   ├── middleware.md       # 公司中间件接入
│   │   └── alerting.md         # 监控告警
│   └── python/                  # Python 技术栈
│       ├── django/SKILL.md     # Django 模式
│       ├── fastapi.md          # FastAPI 异步
│       └── alerting.md         # 监控告警
├── java-backend/SKILL.md         # 一级：Java 快速入口
├── golang-backend/SKILL.md      # 一级：Go 快速入口
└── python-backend/SKILL.md      # 一级：Python 快速入口
```

## 一级入口定位

| 一级目录 | 定位 | 职责 |
|----------|------|------|
| `java-backend/` | 快速入口 | 完整工作流教程，新人上手 |
| `golang-backend/` | 快速入口 | 完整工作流教程，新人上手 |
| `python-backend/` | 快速入口 | 完整工作流教程，新人上手 |

## 二级专业定位

| 二级目录 | 定位 | 职责 |
|----------|------|------|
| `backender/java/` | 深入专项 | Java 特定框架、安全、TDD、中间件 |
| `backender/golang/` | 深入专项 | Go 特定框架、gRPC |
| `backender/python/` | 深入专项 | Python 特定框架 |
| `backender/api/` | 通用规范 | RESTful API 设计（跨语言） |
| `backender/database/` | 通用规范 | 数据库设计（跨语言） |
| `backender/company/` | 企业规范 | 各语言企业标准 |

## 引用关系

### Java

```
java-backend/SKILL.md (快速入口)
├── rules/java/coding-style.md (编码规范)
├── rules/java/testing.md (测试规范)
├── rules/java/security.md (安全规范)
└── backender/
    ├── company/java.md (企业标准)
    ├── java/springboot/SKILL.md (Spring Boot)
    ├── java/springboot/security.md (安全)
    ├── java/springboot/tdd.md (测试)
    ├── java/middleware.md (中间件 ⭐)
    └── java/alerting.md (监控告警)
```

### Go

```
golang-backend/SKILL.md (快速入口)
├── rules/golang/coding-style.md (编码规范)
├── rules/golang/testing.md (测试规范)
└── backender/
    ├── company/golang.md (企业标准)
    ├── golang/gin/SKILL.md (Gin)
    ├── golang/grpc.md (gRPC)
    └── golang/alerting.md (监控告警)
```

### Python

```
python-backend/SKILL.md (快速入口)
├── rules/python/coding-style.md (编码规范)
├── rules/python/testing.md (测试规范)
└── backender/
    ├── company/python.md (企业标准)
    ├── python/fastapi.md (FastAPI)
    ├── python/django/SKILL.md (Django)
    └── python/alerting.md (监控告警)
```

## 跨语言统一规范

所有后端项目均需遵循：

| 规范 | 文件 | 说明 |
|------|------|------|
| Git Workflow | `rules/backend/git-workflow.md` | 分支/提交/PR 规范 |
| CI Hooks | `rules/backend/hooks.md` | 自动化验证 |
| API 设计 | `skills/backender/api/SKILL.md` | RESTful 规范 |
| 数据库 | `skills/backender/database/SKILL.md` | 设计规范 |
| 代码审查 | `skills/backender/codereviewer/SKILL.md` | 审查清单 |
| 合规评估 | `skills/backender/compliance.md` | Skill 质量评估 |
