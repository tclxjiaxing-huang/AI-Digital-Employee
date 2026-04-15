---
name: backender
description: >-
  在后端实现、联调、修缺陷、改接口、数据库、异步任务或外部集成时启用；提供与语言无关的统一行为约束，自动检测项目技术栈后路由到 `java/`、`python/`、`golang/` 子目录的语言专属工作流。
---

# 一、技能概述

本技能约束 **主会话或后端工程师子 Agent** 在编写、修改后端相关代码时的 **通用行为与交付习惯**，使不同语言和模块下的后端产出在文档、契约、测试和验证方式上保持一致。

**核心原则：**

- **规范优先级**：业务仓库根目录 **`AGENTS.md`** / **`CLAUDE.md`** 等显式说明 **高于** 本技能；其次为本插件 **`rules/common/`**、**`rules/backend/`** 与对应语言规则目录；再次为本技能与 `skills/backender/<language>/` 子目录。
- **文档先行**：涉及模块公开能力、前端接口或第三方交互时，先更新模块 `index.md` 与 `interfaces.md`，再进入实现与测试。
- **契约分层**：`docs/api-contract.md` 负责**跨端共享索引**；模块 `interfaces.md` 负责**详细契约定义**。二者需要同步，但不能互相替代。

# 二、用法

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. 需要 **新增或修改** 后端 API、服务、Repository、Schema、DTO、异步任务、缓存、消息队列或第三方集成代码。
2. 需要 **与前端联调** 或维护共享契约索引与模块详细契约的一致性。
3. 需要在 Java、Python、Go 之间保持统一的后端协作方式、文档先行习惯与验证口径。
4. 已识别语言，准备继续读取 `skills/backender/java/SKILL.md`、`skills/backender/python/SKILL.md`、`skills/backender/golang/SKILL.md` 前，应先读本技能建立统一基线。

## 何时不用

以下情况 **不必** 机械套用本技能全文：

1. **纯问答**、方案讨论或不修改任何业务文件的架构交流。
2. 任务 **完全落在前端、测试、文档排版** 等与后端实现无关的范围。
3. 业务仓库已有更细的后端技能且用户明确要求 **仅以项目技能为准**；若不冲突，本技能仍可作为底线参考。

# 三、技能内容

## 1. 前置条件

1. **读取业务仓库根目录 `AGENTS.md`**（或等价文档），确认：后端目录、语言、包管理器、测试与构建命令、目录约定。
2. **识别语言与影响范围**：明确是 Java、Python 还是 Go，并识别影响的是 API、服务、数据库、异步任务还是外部集成。
3. **若涉及前后端联调或对外契约**：先读取共享契约索引（如 `docs/api-contract.md`）及其链接到的详细契约；若受影响模块已有 `index.md` 与 `interfaces.md`，必须继续读取这些模块文档。
4. **按优先级加载规则**：`rules/common/*` → `rules/backend/*` → 对应语言规则目录。
5. **技术栈检测与路由**（见下文「技术栈检测算法」）：识别语言后，读取 `skills/backender/<language>/SKILL.md`。对 Python / Go 涉及 PostgreSQL 时，还要继续读取 `skills/backender/database-postgres.md` 与各自 `database.md`；对 Java 则继续读取 `java/database.md` 与相关 middleware 文档。

## 2. 与 `rules/`、`agents/`、`skills/` 的引用

| 资源                                            | 用途                                                    |
| ----------------------------------------------- | ------------------------------------------------------- |
| `rules/common/`                                 | API 契约、安全、测试、数据库、DDD、开发流程等跨语言要求 |
| `rules/backend/`                                | 后端文档、git、hooks 等公共约定                         |
| `rules/java/`、`rules/python/`、`rules/golang/` | 语言专属硬性约束                                        |
| `skills/backender/database-postgres.md`         | Python / Go 共享 PostgreSQL 规范                        |
| `skills/backender/java/SKILL.md`                | Java 后端工作流与补充材料                               |
| `skills/backender/python/SKILL.md`              | Python 后端工作流与补充材料                             |
| `skills/backender/golang/SKILL.md`              | Go 后端工作流与补充材料                                 |
| `agents/backend-engineer.md`                    | 后端角色边界、交付要求与禁用事项                        |
| `skills/backender/INDEX.md`                     | 可选导航：目录结构、加载顺序速查                        |

## 3. 统一执行习惯（与语言无关）

1. **文档先行**：模块公开能力、前端接口、第三方交互发生变化时，先更新 `index.md` 与 `interfaces.md`，再编码。
2. **契约双层同步**：共享契约索引负责跨端发现，模块 `interfaces.md` 负责详细定义；涉及联调时必须同时检查两层是否一致。
3. **最小必要改动**：仅修改与需求直接相关的模块、文档与测试，避免顺手重构无关代码。
4. **边界可验证**：在系统边界做参数校验、权限校验、错误映射和超时/重试/幂等约束检查。
5. **数据副作用可控**：涉及数据库、缓存、消息时，同时检查迁移、索引、事务、回滚与补偿策略。
6. **诚实报告验证**：明确列出已执行与未执行的验证，禁止虚构测试、构建或联调结果。

## 4. 分步流程（建议）

1. **对齐输入**：明确需求来源、影响模块、验收标准、非目标与外部依赖。
2. **加载规范**：`AGENTS.md` → `rules/`（按前置条件 §1.4 顺序）→ 本技能 → `skills/backender/<language>/SKILL.md`。
3. **梳理文档与契约**：更新受影响模块 `index.md`、`interfaces.md`，必要时同步 `docs/api-contract.md`。
4. **编写或调整测试**：先覆盖主路径与关键失败路径，再进入实现。
5. **实现**：按契约与现有模式完成最小代码改动。
6. **验证与交付**：运行项目约定的测试 / Lint / 构建 / 迁移校验，并说明接口、配置、数据结构与验证结果。

## TDD 实施

本技能指导 **编写或修改生产后端代码**，须遵循 **测试驱动** 的节奏；**具体命令与测试目录** 以业务仓库为准（见 `AGENTS.md`、构建文件、CI 配置及对应语言快速入口）。

1. **RED**：先为本次行为增加或调整自动化测试，至少覆盖主路径和关键失败路径；运行测试并确认失败原因与「尚未实现」一致。
2. **GREEN**：编写最少实现使测试通过；避免同时引入无关功能或大范围重构。
3. **REFACTOR**：测试全绿后再整理结构、命名与边界；重构后重复运行同一批测试。
4. **禁止**：先写实现再补测试、为通过测试而放宽业务断言、跳过失败原因分析直接修改断言。

**验证命令：** 以项目文档为准逐项列出，例如 `<构建工具> test`、`lint`、`build`、迁移校验或契约校验命令。

**完成定义：** 与本次改动相关的测试通过；项目启用的 Lint/构建/类型检查无新增违规；文档与契约已同步更新；交付说明明确列出影响范围和验证结果。

## 技术栈检测与路由算法

当进入后端任务时，按以下步骤自动识别技术栈并路由到对应子目录：

1. **读取项目根目录 `AGENTS.md`**（或 `CLAUDE.md`），从中提取技术栈关键词。
2. **关键词匹配**：
   - 包含 `Java` / `Spring` / `Maven` / `Gradle` / `pom.xml` / `build.gradle` → **java**
   - 包含 `Python` / `FastAPI` / `Django` / `Flask` / `pip` / `pyproject.toml` → **python**
   - 包含 `Go` / `Golang` / `Gin` / `gRPC` / `go.mod` → **golang**
3. **多语言项目**：按本次任务影响范围选择主语言；若同时涉及多语言，逐一处理并分别路由。
4. **无法检测**：向用户询问确认语言后继续。
5. **路由**：读取 `skills/backender/<language>/SKILL.md`。对 Java，先读 `skills/backender/java/SKILL.md`（版本路由入口），再按版本读取 `java/java8/SKILL.md` 或 `java/java17/SKILL.md`，并按需加载 `java/database.md`、`java/middleware/*.md`；对 Python / Go，读取语言 SKILL 后，若涉及 PostgreSQL，再继续读 `skills/backender/database-postgres.md` 与各自 `database.md`。
6. **Java 额外步骤**：执行 `rules/java/java.md` 版本检测，根据结果加载 `rules/java8/` 或 `rules/java17/`。

### 技术栈矩阵

| 维度         | Java                         | Python         | Go          |
| ------------ | ---------------------------- | -------------- | ----------- |
| **主要版本** | 由 `rules/java/java.md` 判定 | Python 3.11+   | Go 1.21+    |
| **Web 框架** | Spring Boot 2.4.x / 3.x      | FastAPI        | Gin         |
| **ORM**      | MyBatis-Plus                 | SQLAlchemy 2.x | GORM / sqlx |
| **数据库**   | MySQL / OceanBase / TiDB     | PostgreSQL     | PostgreSQL  |

### 语言子目录内容

| 子目录    | 包含文件                                                                                                                                                      | 说明                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `java/`   | SKILL.md（路由入口）, java8/SKILL.md, java17/SKILL.md, java17/coding-standards.md, project-structure.md, database.md, alerting.md, middleware.md, springboot/ | Java 后端完整工作流与补充（按版本分目录） |
| `python/` | SKILL.md, project-structure.md, database.md, patterns.md, testing.md, alerting.md, fastapi.md, django/                                                        | Python 后端完整工作流与补充               |
| `golang/` | SKILL.md, project-structure.md, database.md, patterns.md, testing.md, alerting.md, grpc.md, gin/                                                              | Go 后端完整工作流与补充                   |

# 四、行为边界

1. **不替代项目最终规范**：业务仓库 `AGENTS.md`、`CLAUDE.md` 与项目级技能若有更严格要求，以项目文档为准。
2. **不虚构契约与结果**：不得编造不存在的 API、错误码、数据库结构、第三方能力或未执行的测试结果。
3. **共享索引不替代详细契约**：`docs/api-contract.md` 不能替代模块 `interfaces.md`；若只有共享索引而无详细契约，应先补详细定义再实现。
4. **不绕过文档门禁**：不得跳过 `index.md` / `interfaces.md` 直接编码；发现入口失效或规范漂移时先修定义层。

# 五、快速检查清单

**流程与规范**

- [ ] 已 Read 业务仓库 `AGENTS.md`（或等价文档），并识别语言与影响范围
- [ ] 已按顺序读取 `skills/backender/<language>/SKILL.md` 与相关 `rules/`
- [ ] 涉及接口时，已读取共享契约索引及受影响模块详细契约

**实现质量**

- [ ] 已先更新 `index.md` 与 `interfaces.md`，必要时同步 `docs/api-contract.md`
- [ ] 改动范围最小，无无关重构或大范围重排
- [ ] 参数校验、权限、错误处理、事务和副作用边界已检查

**测试与诚实**

- [ ] 已按 TDD 完成 RED → GREEN → REFACTOR，或与项目文档一致说明替代验证方式
- [ ] 已运行或明确说明无法运行的测试 / Lint / 构建 / 迁移校验，未虚构结果

**交付**

- [ ] 已说明影响的接口、配置项、数据结构与验证结果
- [ ] 共享契约索引与模块详细契约的层次关系在本次交付中保持一致
- [ ] 已按 `agents/backend-engineer.md` 完成 changelog 或 `backend-log.md`（视模式而定），并可在回复中给出路径
