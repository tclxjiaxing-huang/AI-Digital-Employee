---
name: backender
description: >-
  在后端实现、联调、修缺陷、改接口、数据库、异步任务或外部集成时启用；提供与语言无关的统一行为约束，先识别新项目/存量维护/升级迁移模式，再路由到 `java/`、`python/`、`golang/` 子目录的语言专属工作流。
---

# 一、技能概述

本技能约束 **主会话或后端工程师子 Agent** 在编写、修改后端相关代码时的 **通用行为与交付习惯**，使不同语言和模块下的后端产出在文档、契约、测试和验证方式上保持一致，同时兼容新项目与历史项目。

**核心原则：**

- **规范优先级**：业务仓库根目录 **`AGENTS.md`** / **`CLAUDE.md`** 等显式说明 **高于** 本技能；其次为本插件 **`rules/common/`**、**`rules/backend/`** 与对应语言规则目录；再次为本技能与 `skills/backender/<language>/` 子目录。
- **模式先行**：进入后端任务时，先判断当前属于 **新项目默认**、**存量维护** 还是 **升级迁移**，不要把新项目模板直接套到历史项目。
- **文档分层**：`docs/api-contract.md` 负责**跨端共享索引**；模块 `interfaces.md` 负责**详细契约定义**。二者需要同步，但不能互相替代。
- **兼容优先**：普通功能和修复任务默认跟随项目现状；换框架、换 ORM、换 Redis 客户端、换目录结构都属于显式迁移决策。

# 二、用法

## 何时使用

在以下情况 **应 Read 并遵循** 本技能：

1. 需要 **新增或修改** 后端 API、服务、Repository、Schema、DTO、异步任务、缓存、消息队列或第三方集成代码。
2. 需要 **与前端联调** 或维护共享契约索引与模块详细契约的一致性。
3. 需要在 Java、Python、Go 之间保持统一的后端协作方式、文档与验证口径。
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
3. **识别项目模式**：判断当前是新项目默认、存量维护还是升级迁移；识别已有框架、ORM、Redis 客户端、HTTP 客户端、数据库类型、测试与 CI 栈。
4. **若涉及前后端联调或对外契约**：先读取共享契约索引（如 `docs/api-contract.md`）及其链接到的详细契约；若受影响模块已有 `index.md` 与 `interfaces.md`，继续读取这些模块文档。
5. **按优先级加载规则**：`rules/common/*` → `rules/backend/*` → 对应语言规则目录。
6. **技术栈检测与路由**：识别语言后，读取 `skills/backender/<language>/SKILL.md`。对 Python / Go，仅在涉及 PostgreSQL 时继续读取 `skills/backender/database-postgres.md` 与各自 `database.md`；对 Java 按需读取 `java/database.md` 与相关 middleware 文档。

## 2. 与 `rules/`、`agents/`、`skills/` 的引用

| 资源 | 用途 |
| ---- | ---- |
| `rules/common/` | API 契约、安全、测试、数据库、DDD、开发流程等跨语言要求 |
| `rules/backend/compatibility.md` | 新项目、存量维护、升级迁移三种模式的裁决原则 |
| `rules/backend/interface-documentation.md` | 模块文档与最小可用契约说明要求 |
| `rules/backend/outbound-integration.md` | 外部 API / RPC / MQ / SDK 调用的统一治理要求 |
| `rules/backend/local-startup.md` | 本地启动、Runtime 模式、QA 依赖与 E2E 启动契约 |
| `rules/backend/hooks.md` | Hook / CI 的渐进式落地策略 |
| `rules/java/`、`rules/python/`、`rules/golang/` | 语言专属硬性约束 |
| `skills/backender/java/SKILL.md` | Java 后端工作流与补充材料 |
| `skills/backender/python/SKILL.md` | Python 后端工作流与补充材料 |
| `skills/backender/golang/SKILL.md` | Go 后端工作流与补充材料 |
| `agents/backend-engineer.md` | 后端角色边界、交付要求与禁用事项 |

## 3. 统一执行习惯（与语言无关）

1. **兼容优先**：普通功能与修复默认跟随项目现有栈，不借机换框架、换 ORM、换客户端。
2. **文档分层落盘**：新项目与已文档化模块走完整 `index.md` + `interfaces.md`；存量未文档化模块先补最小可用契约说明。
3. **契约双层同步**：共享契约索引负责跨端发现，模块 `interfaces.md` 负责详细定义；涉及联调时必须同时检查两层是否一致。
4. **单系统单入口**：外部系统调用应收口到稳定的 adapter / client / manager / integration 层。
5. **最小必要改动**：仅修改与需求直接相关的模块、文档与测试，避免顺手重构无关代码。
6. **边界可验证**：在系统边界做参数校验、权限校验、错误映射和超时 / 重试 / 幂等约束检查。
7. **数据副作用可控**：涉及数据库、缓存、消息时，同时检查迁移、索引、事务、回滚与补偿策略。
8. **Runtime 可消费**：涉及本地启动、联调、冒烟或 E2E 时，应提供可被机器和人共同消费的 runtime 信息，而不是散落在 README 或口头说明中。
9. **诚实报告验证**：明确列出已执行与未执行的验证，禁止虚构测试、构建或联调结果。

## 4. 分步流程（建议）

1. **对齐输入**：明确需求来源、影响模块、验收标准、非目标与外部依赖。
2. **判断模式**：新项目默认、存量维护、升级迁移三选一；若不确定，按存量维护保守处理。
3. **加载规范**：`AGENTS.md` → `rules/` → 本技能 → `skills/backender/<language>/SKILL.md`。
4. **梳理文档与契约**：按项目模式更新完整文档或最小契约说明，必要时同步 `docs/api-contract.md`。
5. **梳理 Runtime**：若涉及本地启动、联调、冒烟或 E2E，读取或补充 `runtime-manifest.yaml`（或等价机器可读清单）与 `docs/runtime/local-startup.md`（或等价 runbook），明确模式、依赖目标、就绪检查、路径可读性与风险边界。
6. **编写或调整测试**：新项目优先标准 TDD；存量项目优先补特征测试、回归测试或集成冒烟。
7. **实现**：按契约与现有模式完成最小代码改动；外部集成统一收口到稳定入口。
8. **验证与交付**：运行项目约定的测试 / Lint / 构建 / 迁移校验；若涉及 Runtime，先确认仓库根目录、当前工作目录和关键启动文件可读取，再执行 `doctor / start / smoke / stop` 或等价流程，并说明接口、配置、数据结构与验证结果。

## TDD 实施

本技能指导 **编写或修改生产后端代码**，须遵循 **测试驱动** 的节奏；**具体命令与测试目录** 以业务仓库为准（见 `AGENTS.md`、构建文件、CI 配置及对应语言快速入口）。

### 新项目与边界清晰模块

1. **RED**：先为本次行为增加或调整自动化测试，至少覆盖主路径和关键失败路径；运行测试并确认失败原因与“尚未实现”一致。
2. **GREEN**：编写最少实现使测试通过；避免同时引入无关功能或大范围重构。
3. **REFACTOR**：测试全绿后再整理结构、命名与边界；重构后重复运行同一批测试。

### 存量维护与高耦合模块

1. 先补 **特征测试**、回归测试或最小可运行集成测试，锁定触达路径行为。
2. 在不扩大范围的前提下做最小改动。
3. 运行与本次改动相关的真实验证命令；若无法自动化覆盖，给出可重复的手工验证步骤。

### 禁止

- 先写实现再补测试
- 为通过测试而放宽业务断言
- 未看失败原因就直接修改断言
- 以“老项目测试薄弱”为理由完全不补触达路径验证

**完成定义：** 与本次改动相关的测试或替代验证通过；项目启用的 Lint / 构建 / 类型检查无新增违规；文档与契约已按项目模式同步更新；交付说明明确列出影响范围和验证结果。

## 5. 技术栈检测与路由算法

1. **读取项目根目录 `AGENTS.md`**（或 `CLAUDE.md`），从中提取技术栈关键词。
2. **关键词匹配**：
   - 包含 `Java` / `Spring` / `Maven` / `Gradle` / `pom.xml` / `build.gradle` → **java**
   - 包含 `Python` / `FastAPI` / `Django` / `Flask` / `pip` / `pyproject.toml` → **python**
   - 包含 `Go` / `Golang` / `Gin` / `gRPC` / `go.mod` → **golang**
3. **多语言项目**：按本次任务影响范围选择主语言；若同时涉及多语言，逐一处理并分别路由。
4. **无法检测**：向用户询问确认语言后继续。
5. **路由**：
   - Java：读取 `skills/backender/java/SKILL.md`，再按版本进入 `java/java8/SKILL.md` 或 `java/java17/SKILL.md`
   - Python：读取 `skills/backender/python/SKILL.md`，并按项目实际框架、ORM、数据库判断是否加载专项文档
   - Go：读取 `skills/backender/golang/SKILL.md`，并按项目实际框架、ORM、数据库判断是否加载专项文档

### 技术栈矩阵（新项目默认，不是对存量项目的强制换栈要求）

| 维度 | Java | Python | Go |
| ---- | ---- | ---- | ---- |
| **主要版本** | 由 `rules/java/java.md` 判定 | 新项目默认 3.11+ | 新项目默认 1.21+ |
| **Web 框架** | 常见 Spring Boot 2.4.x / 3.x | 新项目常见 FastAPI | 新项目常见 Gin |
| **ORM** | MyBatis / MyBatis-Plus / 现状优先 | SQLAlchemy 1.4 / 2.x 或项目现状 | GORM / sqlx / `database/sql` |
| **数据库** | MySQL / OceanBase / TiDB / 项目现状 | PostgreSQL / MySQL / 项目现状 | PostgreSQL / MySQL / 项目现状 |

# 四、行为边界

1. **不替代项目最终规范**：业务仓库 `AGENTS.md`、`CLAUDE.md` 与项目级技能若有更严格要求，以项目文档为准。
2. **不虚构契约与结果**：不得编造不存在的 API、错误码、数据库结构、第三方能力或未执行的测试结果。
3. **不隐式换栈**：普通功能、修复和联调任务中，不把换 ORM、换 Redis 客户端、换目录结构、换 HTTP 客户端当成顺手动作。
4. **共享索引不替代详细契约**：`docs/api-contract.md` 不能替代模块 `interfaces.md`；存量未文档化模块至少要补最小可用契约说明。
5. **不借门禁阻塞存量修复**：发现文档缺失时，先补最小入口或最小契约说明，再继续实现，而不是直接停工。

# 五、快速检查清单

**流程与规范**

- [ ] 已 Read 业务仓库 `AGENTS.md`（或等价文档），并识别语言、影响范围与项目模式
- [ ] 已按顺序读取 `skills/backender/<language>/SKILL.md` 与相关 `rules/`
- [ ] 涉及接口时，已读取共享契约索引及受影响模块详细契约

**实现质量**

- [ ] 已按项目模式更新完整文档或最小可用契约说明，必要时同步 `docs/api-contract.md`
- [ ] 若涉及本地启动、联调、冒烟或 E2E，已提供或更新 `runtime-manifest.yaml`（或等价清单）与运行说明
- [ ] 改动范围最小，无无关重构或大范围重排
- [ ] 参数校验、权限、错误处理、事务和副作用边界已检查
- [ ] 若涉及 Runtime，已检查仓库根目录、当前工作目录和关键启动文件的可读性

**测试与诚实**

- [ ] 已按项目模式完成 TDD、特征测试、回归测试或等价替代验证
- [ ] 若涉及 Runtime，已执行或说明无法执行 `doctor / start / smoke / stop`
- [ ] 已运行或明确说明无法运行的测试 / Lint / 构建 / 迁移校验，未虚构结果

**交付**

- [ ] 已说明影响的接口、配置项、数据结构与验证结果
- [ ] 共享契约索引与模块详细契约的层次关系在本次交付中保持一致
- [ ] 已按 `agents/backend-engineer.md` 完成 changelog 或 `backend-log.md`（视模式而定），并可在回复中给出路径
