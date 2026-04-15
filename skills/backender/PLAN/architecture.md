# 后端架构设计规范

> 基于 DDD（领域驱动设计）的后端模块化规范，强调边界清晰、单入口/单出口、对 AI 与 subagent 友好。

## 目标

- 按业务能力而不是技术层切分模块
- 每个模块只暴露一个稳定入口，避免跨模块随意引用内部实现
- 让人和 AI 都能先看模块索引，再进入局部代码修改
- 让模块文档先于代码落地，避免边界和接口在实现中漂移
- 降低跨模块改动带来的耦合、回归和定位成本

## 核心原则

### 1. 以领域模块作为一等边界

- 一个模块就是一个 bounded context 或明确业务子域
- 模块内部可以有 application、domain、infrastructure、interfaces 等分层
- 模块外部不感知模块内部目录细节，只感知模块对外契约

### 2. 单入口、单出口

- 每个模块必须有一个模块索引文件 `index.md`，作为人和 AI 的统一入口
- 每个模块必须有一个接口文档文件 `interfaces.md`，承载与前端、第三方系统交互的完整契约
- 每个模块必须有一个对外代码入口，统一暴露该模块允许外部使用的能力
- 任何跨模块访问都必须从入口进入，不能绕过入口直接调用内部 service、repository、entity、infra
- 模块对外输出也必须从统一出口发出，例如 facade、application service、integration event

### 3. index 不是文档摆设，而是模块路由表

模块根目录下的 `index.md` 至少包含：

- 模块职责：这个模块负责什么，不负责什么
- 对外能力：暴露哪些 command、query、event、api
- 代码入口与统一出口：Facade、Module、`__init__.py`、`exports.go`、事件出口、集成出口
- 公开方法：方法名、输入、输出、错误、调用方
- 前端交互接口摘要：路径或主题、协议、用途、关联方法
- 第三方交互摘要：系统名、方向、协议、拥有者适配器
- 输入输出：请求 DTO、响应 DTO、领域事件、集成事件
- 关键约束：领域不变量、事务边界、一致性规则
- 依赖关系：依赖哪些外部模块，只能依赖它们的入口
- 热点文件：AI 常见修改入口、核心聚合、应用服务、适配器位置

模块根目录下的 `interfaces.md` 至少包含：

- 前端接口契约：鉴权、请求、响应、错误码、兼容性约束
- 第三方出站接口：目标系统、端点或主题、超时、重试、幂等、失败处理
- 第三方入站接口：Webhook、回调、Consumer、事件 Schema、验签和去重策略
- 版本变更说明：新增、废弃、兼容性影响、回滚注意事项

### 4. 模块之间只能通过契约协作

- 允许：facade / application service / published event / anti-corruption layer
- 禁止：跨模块直接 import 对方 repository、mapper、model、entity、infrastructure
- 禁止：一个模块直接读写另一个模块的数据表来完成业务逻辑
- 禁止：为了省事跳过模块入口直连内部实现

### 5. 先定边界，再写代码

新增模块或改造模块时，先定义：

- 模块名称与职责
- 模块入口
- 模块出口
- 模块对外契约
- 模块文档：`index.md` 与 `interfaces.md`
- 模块依赖方向
- 模块内部聚合与应用服务

在边界不清楚之前，不允许直接展开实现。

## 推荐模块结构

```text
modules/
└── order/
    ├── index.md               # 模块索引，AI 与人工统一入口
    ├── interfaces.md          # 前端与第三方交互接口文档
    ├── api/                   # 对外代码入口与契约
    ├── application/           # 用例编排、事务边界
    ├── domain/                # 聚合、实体、值对象、领域服务
    ├── infrastructure/        # DB、MQ、缓存、三方适配
    └── interfaces/            # HTTP、RPC、Consumer 等适配层
```

## 语言映射

### Java

- 模块索引：`index.md`
- 对外代码入口：`<ModuleName>Module.java`、`<ModuleName>Facade.java` 或 application service 门面
- 外部模块只能依赖公开 DTO、command、query、facade interface

### Python

- 模块索引：`index.md`
- 对外代码入口：模块根包 `__init__.py` 或明确的 facade 文件
- 外部模块只能从模块包导出的公开符号进入

### Go

- 模块索引：`index.md`
- 对外代码入口：包级导出入口文件，例如 `module.go`、`exports.go`
- 外部模块只能依赖导出接口与 DTO，不能引用 internal 实现细节

## AI / Subagent 工作方式

当 AI 修改某个模块时，必须遵循以下顺序：

1. 先读模块 `index.md`
2. 再读模块 `interfaces.md`
3. 根据文档判断本次修改属于 command、query、event、frontend api 还是 third-party adapter
4. 只进入文档指向的核心文件，不扫描整个仓库
5. 如需跨模块修改，先读取对方模块 `index.md` 与 `interfaces.md`，再通过对方入口接入
6. 不允许直接在另一个模块的内部目录里“顺手改一下”

这条规则的目的，是把 AI 的工作方式从“全局模糊搜索”变成“按模块索引精确落点”。

## 适用场景

- 中大型单体后端
- 按业务域拆分的模块化服务
- 需要多人协作和 AI 协作的后端仓库
- 后续准备演进为微服务，但当前仍在单仓或单体中的项目

## 反模式

- controller 直接依赖多个模块内部 service
- 一个模块同时暴露多个外部入口，没有统一 facade
- 仓库里只有技术分层，没有业务模块边界
- AI 需要靠全仓 grep 才能判断某个需求应该改哪里
- 业务逻辑散落在 controller、repo、consumer、job 中，没有模块中心

## 落地要求

- 新模块必须提供 `index.md`
- 新模块必须提供 `interfaces.md`
- 新模块必须声明唯一对外代码入口
- 新增或修改前端接口、第三方交互时，必须先更新文档再编码
- 模块之间只能通过入口协作
- 涉及跨模块改动的 PR，必须在变更说明中写清楚入口变化与依赖变化
- 对 AI 编码场景，任务拆分优先按模块分配 subagent，而不是按技术层分配
