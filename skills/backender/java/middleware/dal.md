# Java DAL 多数据源接入规范

适用于公司 Java 服务使用 `dal-new` 做多数据源接入、主备库拆分与只读库隔离。

## 何时使用

- 服务需要接入公司统一 DAL
- 同时使用主库、只读库、OceanBase 或 TiDB
- 需要为不同数据源拆分 Mapper XML 目录

## 核心原则

- DAL 负责数据源注册与切换，业务层不直接硬编码 JDBC 连接。
- 主库、只读库、异构库必须用清晰的数据源名区分。
- XML、Mapper、Repository 必须能一眼看出归属哪个数据源。
- 跨数据源业务不要靠隐式事务兜底，默认采用补偿或异步最终一致。

## 配置示例

```properties
# 主数据源
app.dal.primary=MyServiceDb

# 主业务库
app.dal.datasource.MyServiceDb.dbName=MyServiceDb

# 只读库 / OceanBase
app.dal.datasource.MyServiceDb_ob.dbName=MyServiceDb_ob

# TiDB / 特殊业务库
app.dal.datasource.MyServiceDb_tidb.dbName=MyServiceDb_tidb
```

## 数据源职责矩阵

| 数据源 | 默认角色 | 说明 |
| ------ | -------- | ---- |
| `MyServiceDb` | 主库 | 交易写入、强一致读取 |
| `MyServiceDb_ob` | 只读兼容库 | OceanBase 大查询、导出、报表 |
| `MyServiceDb_tidb` | 分析 / 宽表库 | 工单、统计、宽表查询 |

## wow 风格目录约束

```text
src/main/resources/mapper/
├── main/                # 主库 XML
├── mainOceanBase/       # OceanBase 只读 XML
└── workOrderTidb/       # TiDB XML
```

- 主库写操作 Mapper 只能放主库目录。
- 只读库目录禁止写入 SQL。
- TiDB、OceanBase 等特殊库要用独立目录，不与主库 XML 混放。

## Repository 边界

- `Repository` 对上游暴露领域含义，不暴露底层库名。
- 跨库聚合数据时，聚合逻辑放在 Application / Manager 层，不要塞进单个 Mapper。
- 一个 Mapper 只面向一个数据源，不在同一个 Mapper 里混用不同数据源 SQL。

## 事务原则

- 单数据源事务：正常使用 Spring 本地事务。
- 跨数据源事务：默认不使用全局事务，优先事件、补偿、Outbox。
- 读写分离：写主库，读只读库；对强一致读场景，显式回主库。

## 连接与超时治理

- DAL 只负责数据源编排，不替代各库的容量与超时治理。
- 每个数据源都要明确：连接超时、SQL 超时、只读语义、回退策略。
- OceanBase 与 TiDB 的查询超时应独立于主库设置，避免报表链路拖垮交易链路。
- 只读库 / 分析库故障时，是否回主库必须由接口级别显式声明，禁止隐式兜底。

## 常见场景

### 主库 + 只读库

- 写入、状态变更、幂等校验走主库。
- 报表、导出、大分页查询走只读库。

### 主库 + TiDB

- 核心交易仍走主库。
- 大宽表、工单、分析类查询走 TiDB。

## 文档要求

- `index.md` 写明每个模块依赖了哪些数据源。
- `interfaces.md` 写清跨库查询的一致性预期、回退策略和超时要求。
- 对 OceanBase / TiDB 查询，还要写明是否允许降级回 MySQL 主库。

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 主数据源 | `app.dal.primary` 已定义 | ⬜ |
| 多数据源 | 命名清晰且职责明确 | ⬜ |
| XML 目录 | 已按数据源拆分 | ⬜ |
| 只读隔离 | 只读库无写 SQL | ⬜ |
| 跨库事务 | 已定义补偿或异步方案 | ⬜ |
