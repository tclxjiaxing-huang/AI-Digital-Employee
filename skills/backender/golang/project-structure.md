# Go 项目结构规范

> 本文件提供 Go 后端项目的**推荐结构模板**与 DDD 模块映射。新项目和新模块可直接参考，存量项目应优先沿用现有结构并做渐进收敛。

## 何时使用

- 创建新的 Go 后端项目
- 规范化现有 Go 项目结构
- 制定 Go 项目目录规范

---

## 标准项目结构

> 以下目录结构主要用于 **新项目 / 新模块模板**。存量项目若已有 `cmd/app`、`internal/app`、`pkg/common` 等稳定布局，不要求为了普通需求整体搬迁。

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

### Go 模块映射

| 项目 | 说明 |
| ---- | ---- |
| 模块索引 | `index.md` |
| 对外代码入口 | 包级导出入口文件，例如 `module.go`、`exports.go` |
| 依赖规则 | 外部模块只能依赖导出接口与 DTO，不能引用 internal 实现细节 |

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
| `handler/` | 接收请求，参数校验 |
| `service/` | 业务逻辑处理 |
| `repository/` | 数据访问层 |
| `model/` | 数据模型 |
| `dto/` | 数据传输对象 |
| `pkg/` | 公共组件 |

---

## 规范参考

- `skills/backender/golang/SKILL.md` - Go 后端工作流
- `rules/golang/coding-style.md` - Go 编码规范
- `rules/common/ddd.md` - DDD 架构设计规范
