# Java 项目结构规范

> 本文件提供 Java 后端项目的**推荐结构模板**与 DDD 模块映射。新项目和新模块可直接参考，存量项目应优先沿用现有结构并做渐进收敛。

## 何时使用

- 创建新的 Java 后端项目
- 规范化现有 Java 项目结构
- 制定 Java 项目目录规范

---

## 标准项目结构

> 以下目录结构主要用于 **新项目 / 新模块模板**。存量项目若已有稳定目录布局，不要求为了普通需求整体搬迁。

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

### Java 模块映射

| 项目 | 说明 |
| ---- | ---- |
| 模块索引 | `index.md` |
| 对外代码入口 | `<ModuleName>Module.java` 或 `<ModuleName>Facade.java` 或 application service 门面 |
| 依赖规则 | 外部模块只能依赖公开 DTO、command、query、facade interface |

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
| `controller/` | 接收请求，参数校验，调用 service |
| `service/` | 业务逻辑处理 |
| `mapper/` | 数据访问层（MyBatis） |
| `entity/` | 数据模型（DO） |
| `dto/` | 数据传输对象 |
| `common/` | 公共组件 |

---

## 规范参考

- `skills/backender/java/SKILL.md` - Java 版本路由入口
- `skills/backender/java/java8/SKILL.md` - Java 8 工作流
- `skills/backender/java/java17/SKILL.md` - Java 17 工作流
- `rules/java/java.md` - Java 版本检测入口
- `rules/common/ddd.md` - DDD 架构设计规范
