# 后端 Skills 索引

> 本文件建立 `skills/backender/二级目录` 与一级 Skills 的映射关系，消除冗余，明确职责分工。

## 目录职责划分

| 层级 | 目录 | 职责 | 定位 |
|------|------|------|------|
| **一级** | `skills/java-backend/` | Java 后端完整工作流 | 快速入口/完整教程 |
| **一级** | `skills/golang-backend/` | Go 后端完整工作流 | 快速入口/完整教程 |
| **一级** | `skills/python-backend/` | Python 后端完整工作流 | 快速入口/完整教程 |
| **二级** | `skills/backender/java/` | Java 框架细分模式 | 深入参考/专项模式 |
| **二级** | `skills/backender/golang/` | Go 框架细分模式 | 深入参考/专项模式 |
| **二级** | `skills/backender/python/` | Python 框架细分模式 | 深入参考/专项模式 |

## 引用关系

### Java

```
skills/java-backend/SKILL.md (快速入口)
└── 引用 → rules/java/coding-style.md
└── 引用 → skills/backender/java/springboot/SKILL.md (Spring Boot 深入)
└── 引用 → skills/backender/java/jpa.md (JPA 深入)
└── 引用 → skills/backender/company/java.md (企业规范)
```

### Go

```
skills/golang-backend/SKILL.md (快速入口)
└── 引用 → rules/golang/coding-style.md
└── 引用 → skills/backender/golang/gin/SKILL.md (Gin 深入)
└── 引用 → skills/backender/golang/grpc.md (gRPC 深入)
└── 引用 → skills/backender/company/golang.md (企业规范)
```

### Python

```
skills/python-backend/SKILL.md (快速入口)
└── 引用 → rules/python/coding-style.md
└── 引用 → skills/backender/python/fastapi.md (FastAPI 深入)
└── 引用 → skills/backender/python/django/SKILL.md (Django 深入)
└── 引用 → skills/backender/company/python.md (企业规范)
```

## 统一规范

无论使用一级或二级，所有后端项目均需遵循：

- `rules/common/` - 通用开发规范
- `rules/backend/hooks.md` - CI Hooks 验证
- `skills/backender/api/SKILL.md` - API 设计规范
- `skills/backender/database/` - 数据库规范
- `skills/backender/codereviewer/SKILL.md` - 代码审查规范
- `skills/backender/infra/docker/SKILL.md` - Docker 容器化
