# Python 项目结构规范

> 本文件提供 Python 后端项目的**推荐结构模板**与 DDD 模块映射。新项目和新模块可直接参考，存量项目应优先沿用现有结构并做渐进收敛。

## 何时使用

- 创建新的 Python 后端项目
- 规范化现有 Python 项目结构
- 制定 Python 项目目录规范

---

## 标准项目结构

> 以下目录结构主要用于 **新项目 / 新模块模板**。存量项目若已有 `src/`、`apps/`、`service/`、`views/` 等稳定布局，不要求为了普通需求整体搬迁。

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

## DDD 模块化结构

中大型后端项目推荐先按业务模块划分，再在模块内部做 DDD 分层。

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

### Python 模块映射

| 项目 | 说明 |
| ---- | ---- |
| 模块索引 | `index.md` |
| 对外代码入口 | `__init__.py` 或明确的 facade 文件 |
| 依赖规则 | 外部模块只能从模块包导出的公开符号进入 |

### 模块设计约束

| 约束 | 说明 |
| ---- | ---- |
| 单入口 | 模块之间只能通过模块入口协作，不能直接调用内部实现 |
| 单出口 | 模块对外事件、能力暴露、状态变更应从统一出口发出 |
| 模块文档 | 新项目与已文档化模块维护 `index.md` / `interfaces.md`；存量未文档化模块至少补最小契约说明 |
| 文档时机 | 新项目与已文档化模块开发前先更新文档；存量模块按最小可用原则补齐 |
| 边界清晰 | 模块内部细节不对外暴露 |

---

## 目录职责

| 目录 | 职责 |
| ------ | ------ |
| `api/` | 接收请求，参数校验 |
| `services/` | 业务逻辑处理 |
| `repositories/` | 数据访问层 |
| `models/` | SQLAlchemy 数据模型 |
| `schemas/` | Pydantic 数据传输对象 |
| `utils/` | 工具函数 |

---

## 规范参考

- `skills/backender/python/SKILL.md` - Python 后端工作流
- `rules/python/coding-style.md` - Python 编码规范
- `rules/common/ddd.md` - DDD 架构设计规范
