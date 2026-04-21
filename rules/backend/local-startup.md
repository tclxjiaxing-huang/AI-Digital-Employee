# 后端本地启动与 Runtime 规范

> 本文件定义后端服务在 **本地启动、联调、冒烟、E2E 验证** 场景下的统一 Runtime 标准，覆盖本地依赖、QA 依赖、就绪判定、风险边界与 E2E 消费方式。

## 1. 何时使用

- 需要在本地启动后端服务进行联调、排障、冒烟或 E2E 验证
- 需要让 E2E、测试工程师或其他 Agent 稳定消费项目启动方式
- 需要明确数据库、中间件、外部依赖到底连本地、QA 还是远端服务
- 需要为 Java / Python / Go 项目统一定义启动契约，而不是要求所有项目使用同一条命令

## 2. 核心原则

### 2.1 统一契约，不强制统一实现

- 本规范统一的是 **Runtime 契约**、模式、检查项和交付物
- 本规范 **不强制** 所有项目改成同一套脚本、同一套启动器或同一种构建工具
- 老项目可以继续使用 `mvn spring-boot:run`、`./gradlew bootRun`、`uv run`、`python manage.py runserver`、`go run`、二进制启动或项目自研脚本
- 只要项目能把这些入口映射成统一的 `doctor / start / smoke / stop` 语义，并优先落到 manifest 中；存量过渡期至少要落到显式 runbook 中，才视为开始按本规范收敛

### 2.2 模式先行

本地启动前，先判断当前属于哪种 Runtime 模式：

1. `local_isolated`
2. `local_hybrid_qa_readonly`
3. `local_hybrid_qa_write`
4. `qa_remote`

若未显式说明，默认按 **`local_isolated`** 处理。

### 2.3 E2E 不猜命令

- E2E、测试 Agent、联调 Agent **不应猜测** 如何启动项目
- 规范化目标是提供机器可读的 Runtime Manifest，明确：
  - 启动命令
  - 健康检查
  - 依赖目标
  - 风险边界
  - 允许的写入范围
- 存量项目过渡期若暂未补齐 manifest，至少提供显式 runbook；E2E 只能按 runbook 执行，不能自行猜测命令

### 2.4 QA 依赖默认保守

- QA 依赖可用于本地联调，但默认优先 **只读**
- 允许写 QA 必须显式声明，并满足隔离与回滚要求
- 不得因为“本地不好配”就默认把所有本地启动都指向 QA 可写资源

## 3. Runtime 模式定义

### 3.1 `local_isolated`

- 应用运行在本地
- 数据库、中间件、本地模拟器或容器也在本地
- 默认优先用于开发、自测、CI、稳定 E2E

适用场景：

- 新项目初始化
- 需要稳定复现的本地排障
- 不希望影响 QA 共享环境

### 3.2 `local_hybrid_qa_readonly`

- 应用运行在本地
- 部分依赖直连 QA，例如 Redis、MQ、ES、只读 DB、副本库或沙箱 API
- 数据库默认只读；写入类动作必须关闭或降级

适用场景：

- 本地无法完整构造真实数据
- 需要复用 QA 中间件中的既有数据
- 联调重点是读链路、查询链路或只读回放

### 3.3 `local_hybrid_qa_write`

- 应用运行在本地
- 允许写入 QA 专用资源
- 仅在项目文档、环境隔离和权限模型都明确时允许使用

适用前提：

- 专用 QA 账号
- 专用库 / schema / topic / bucket / namespace
- 可关闭消费者、定时任务、补偿任务
- 可回滚、可清理、可追踪

### 3.4 `qa_remote`

- 应用本身不在本地，而是远端 QA 服务
- 本模式主要服务于联调或远端排查，不替代“本地启动”交付

注意：

- `qa_remote` 可以作为联调参考
- 但若用户要求“本地启动给 E2E 使用”，不能只交一个远端 QA 地址就算完成

## 4. Runtime 契约

每个后端项目在需要联调、冒烟、E2E 或本地启动规范化时，应提供以下四类动作：

### 4.1 `doctor`

用途：启动前检查环境是否满足运行条件。

至少检查：

- 当前工作目录与仓库根目录可进入、可读取
- `AGENTS.md`、构建文件、主配置文件、manifest / runbook 等关键启动文件可读取
- 必需环境变量是否存在
- 配置文件或 profile 是否可解析
- 目标端口是否被占用
- 依赖地址是否可达
- QA 模式下是否满足账号权限与只读 / 可写约束

若出现以下情况，必须在 `doctor` 阶段直接失败，并归类为 **环境失败**：

- `Operation not permitted`
- `Permission denied`
- 当前工作目录或仓库根目录不可读
- shell、IDE、Agent 对项目目录或关键配置文件缺少访问权限

不得跳过这些错误直接尝试 `start`，也不得把这类问题误报成应用实现缺陷。

### 4.2 `start`

用途：以指定 Runtime 模式启动应用。

要求：

- 支持通过 manifest 指定模式
- 启动日志中打印当前模式、关键 profile、依赖目标
- 不得静默切换到其他环境

### 4.3 `smoke`

用途：在服务启动后做最小健康验证。

至少验证：

- 进程已启动
- 监听端口可达
- 健康检查通过
- 核心依赖连通
- 至少一条正向 API / RPC / 命令链路可用

### 4.4 `stop`

用途：安全停止本地进程和本地附属 Runtime。

要求：

- 关闭本地应用
- 停止容器或本地辅助进程
- 不得误删 QA 共享数据

## 5. Runtime Manifest 规范

### 5.1 应提供机器可读文件

涉及联调、E2E、本地启动规范化的后端项目，默认应在仓库中新增：

- `runtime-manifest.yaml`

推荐位置：

- 仓库根目录
- 或项目根目录下 `docs/runtime/runtime-manifest.yaml`

若项目已有等价机器可读文件，可沿用现状，但字段语义应覆盖本规范要求。

存量项目过渡期若暂未补齐 manifest，至少应先提供显式 `docs/runtime/local-startup.md` 或等价 runbook；但若要交付给 E2E 稳定复用，仍应补齐 manifest。

### 5.2 Manifest 最低字段

至少应包含：

- 项目标识、服务名、技术栈、主要版本
- 仓库根目录或等价工作区标识
- 启动前路径与权限检查：
  - 当前工作目录是否必须可读
  - 哪些关键文件必须可读
  - 遇到权限错误是否直接阻塞
- 支持的 Runtime 模式
- 每个模式的：
  - `doctor`
  - `start`
  - `smoke`
  - `stop`
- 健康检查 URL 或 readiness 命令
- 监听端口
- 必需环境变量
- 依赖清单：
  - 数据库
  - Redis
  - MQ
  - ES
  - 文件存储
  - 外部 API
- 每个依赖当前目标：`local` / `qa` / `remote`
- 每个依赖是否允许写
- 启动超时、readiness 超时、smoke 超时

### 5.3 人读 Runbook

除 manifest 外，建议补充：

- `docs/runtime/local-startup.md`

用于说明：

- 何时用哪种模式
- QA 凭证如何准备
- 项目根目录、关键配置文件和启动脚本的读取前提
- 哪些功能在只读模式下不可测
- 哪些任务 / 消费者 / 定时器默认要关闭
- 失败排查步骤

## 6. 启动成功判定

“启动成功”至少同时满足以下条件：

1. 进程存活
2. 端口监听成功
3. 健康检查通过
4. Manifest 中标记为必须的依赖连通
5. 关键配置加载成功
6. 必要的 schema / migration / bootstrap 校验通过
7. `smoke` 成功

以下情况 **不算启动成功**：

- 进程启动了，但健康检查失败
- 端口起来了，但 DB / Redis / MQ 配置错误
- 应用可访问，但核心依赖连不上
- `doctor` 没过，但仍强行执行了 `start`
- 只能靠人工点几下、没有最小 smoke 验证

## 7. QA 依赖接入边界

### 7.1 数据库

- QA 数据库默认按 **只读** 使用
- 若需要可写 QA 数据库，必须满足：
  - 使用专用 QA 账号
  - 使用专用库 / schema / 表前缀
  - 自动迁移默认关闭，或显式声明只跑在隔离资源
  - 可回滚、可清理、可追踪

### 7.2 中间件

- Redis / MQ / ES / S3 等可连 QA，但应优先指向隔离命名空间
- consumer、scheduler、补偿任务、批处理任务默认可关闭
- 若连接 QA MQ，必须明确：
  - topic / group / consumer group
  - 是否允许消费真实历史消息
  - 是否允许生产消息

### 7.3 第三方 API

- 优先使用 sandbox / stub / QA 网关
- 若必须调真实 QA 第三方，需在 runbook 写清账号、限流、幂等、费用与副作用风险

### 7.4 日志与可观测性

启动时必须打印：

- 当前模式
- 当前 profile / env
- 关键依赖目标地址
- 是否只读
- 是否允许写

## 8. 技术栈启动约定

### 8.1 Java

Manifest 中建议显式描述以下信息：

- 构建工具：Maven / Gradle
- 启动入口：`spring-boot:run`、`bootRun`、jar 包、项目脚本
- profile：`local` / `dev` / `qa-readonly` / `qa-write`
- readiness：
  - `/actuator/health`
  - 或项目自定义健康接口

### 8.2 Python

Manifest 中建议显式描述以下信息：

- 运行器：`uv` / `poetry` / `pip` / `python`
- 框架：FastAPI / Flask / Django
- 启动入口：`uvicorn`、`flask run`、`manage.py runserver`、项目脚本
- readiness：
  - `/health`
  - Django / Flask 自定义健康接口

### 8.3 Go

Manifest 中建议显式描述以下信息：

- 启动入口：`go run`、`air`、编译后二进制、项目脚本
- 配置来源：`.env`、yaml、flags
- readiness：
  - `/healthz`
  - `/readyz`
  - 或项目自定义探针

## 9. E2E 与交付要求

### 9.1 E2E 读取顺序

E2E Agent 或测试工程师在执行端到端验证前，按以下顺序读取：

1. 项目根目录 `AGENTS.md`
2. `rules/backend/local-startup.md`
3. `runtime-manifest.yaml`（若存在）
4. `docs/runtime/local-startup.md`（若存在；没有 manifest 时回退到这里）
5. 模块 `index.md` / `interfaces.md` 或最小契约说明

### 9.2 E2E 执行顺序

1. 运行 `doctor`
2. 若 `doctor` 中发现路径不可读、权限不足、TCC / ACL 限制，立即停止并归类为环境失败
3. 运行 `start`
4. 等待 readiness
5. 运行 `smoke`
6. 执行 E2E / 冒烟 / 回归
7. 运行 `stop`

### 9.3 不允许的做法

- 让 E2E 根据 README 零散描述自行猜测启动方式
- 默认把本地服务直接连到 QA 可写数据库
- 启动时静默打开 consumer、scheduler、补偿任务
- 遇到 `Operation not permitted`、`Permission denied` 仍继续启动
- 没有 manifest，却要求 E2E 稳定自动运行
- 没有 readiness / smoke，就宣称“项目可正常启动”

## 快速检查清单

- [ ] 已识别当前 Runtime 模式：`local_isolated` / `local_hybrid_qa_readonly` / `local_hybrid_qa_write` / `qa_remote`
- [ ] 项目已提供 `runtime-manifest.yaml` 或等价机器可读清单
- [ ] Manifest 已包含 `doctor / start / smoke / stop`
- [ ] `doctor` 已覆盖仓库根目录、当前工作目录和关键启动文件的可读性检查
- [ ] 已声明依赖目标、只读 / 可写约束、健康检查和超时
- [ ] QA 数据库默认只读；可写模式已显式隔离并声明风险
- [ ] 启动成功判定包含 readiness 与 smoke，而非仅进程存活
- [ ] E2E / 冒烟 / 联调流程可直接读取 manifest，而不是猜命令
