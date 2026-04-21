# Java DAL 接入规范

适用于 **Java 服务** 通过公司 `DAL` 接入数据库、做多数据源编排、读写分离和动态数据源切换。

## 何时使用

- Java 服务需要接入公司统一 `DAL`
- 服务存在主库 / 读库 / 异构库（如 OceanBase、TiDB）编排需求
- 项目已经使用 `RoutableDataSource` 或计划在 Java 服务中接入公司数据库配置中心能力

## 基本事实

- `DAL` 是 **Java 专属** 的公司数据库接入组件，不作为 Python、Go 等语言的统一方案。
- 其他语言若无官方 `DAL` SDK，默认使用各自驱动、ORM 或项目既有直连方式。
- `DAL` 的本质是 `DataSource` 编排层，负责：
  - 从配置中心获取数据库配置
  - 管理主读库 / 写库集合
  - 读写分离与路由
  - 基于 Druid 的连接池治理

## 版本与接入前提

- 推荐使用 `dal-new 3.6.7+`
- `3.3.0` 及以下版本存在服务端异常时假死问题，不推荐继续使用
- `3.5.0+` 开始依赖统一配置客户端（`configcenterclient`）；升级 `configcenterclient 6.2.x` 时需保证 `dal-new ≥ 3.5.3`，否则可能连接失败
- `3.5.7+` 后权限管控加强，不应再通过手动设置 `projectId/env` 访问其他项目数据库
- `3.6.5+` 对应的 Druid 为 `1.1.10-fix_1`，引入时需排除其他 Druid 版本
- `3.6.6` 之前的 RoundRobin 取连接逻辑在故障实例混入时存在可用库仍偶发失败的问题；新接入或升级优先使用 `3.6.7+`
- `3.6.6+` 支持 `phyTimeoutMillis`，用于 DCDB 优雅切流（默认 `-1` 即不强制关闭）
- 接入 `DAL` 之前，应先完成 DBMS / DBA 侧数据库配置

## 核心原则

- `DAL` 只用于 Java；不要把它抽象成跨语言统一数据库层。
- `RoutableDataSource` 负责路由，不代表业务层可以忽略库边界。
- 一个 `database name` 对应一个 `RoutableDataSource` 实例。
- 强一致读、只读查询、报表查询必须在文档和代码里明确归属。
- 普通业务不要随意调用 `switchToReadDB()` / `switchToWriteDB()` 强切库；强制切换难排查、容易踩坑。

## 依赖示例

```xml
<dependency>
    <groupId>com.ly.dal</groupId>
    <artifactId>dal-new</artifactId>
    <version>3.6.7</version>
</dependency>
```

## 配置来源

### 线上 / 非本地环境

- `projectId`、`env` 通常由环境变量和统一配置客户端获取
- 新版本初始化 `RoutableDataSource` 时，不应再手动硬编码 `projectId/env`

### 本地运行

本地运行通常需要提供 `src/main/resources/tcbase.properties`：

```properties
tcbase.appName=your.app.uk
tcbase.environment=test
```

- `tcbase.appName` 使用应用天眼标识 / UK
- `tcbase.environment` 只使用公司环境约定值，如 `test`、`stage`、`product`
- 若本地通过 Spring 占位符注入环境变量，必须确认实际解析成功，避免把 `${xxx}` 直接传给 `DAL`

## 典型接入方式

### Java Config

```java
@Configuration
public class DataSourceConfig {

    @Bean("mainDataSource")
    public DataSource mainDataSource() {
        RoutableDataSource dataSource = new RoutableDataSource();
        dataSource.setDbName("MainDb");
        dataSource.init();
        return dataSource;
    }

    @Bean
    public PlatformTransactionManager transactionManager(
            @Qualifier("mainDataSource") DataSource mainDataSource) {
        return new DataSourceTransactionManager(mainDataSource);
    }
}
```

### 可选的 JDBC / Druid 参数

```java
RoutableDataSource dataSource = new RoutableDataSource();
Map<String, String> jdbcProperties = new HashMap<>();
jdbcProperties.put("connectTimeout", "1000");   // 默认 60s
jdbcProperties.put("socketTimeout", "60000");   // 默认 120s
// 自定义驱动（MySQL 8）：
// jdbcProperties.put("driverClassName", "com.mysql.cj.jdbc.Driver");
dataSource.setJdbcConnectionProperties(jdbcProperties);
dataSource.setDbName("MainDb");
dataSource.init();
```

- JDBC URL 由 `DAL` 结合配置中心信息自动拼装，`characterEncoding` 会被强制重置为 `utf8`（即便配置 `utf8mb4`）
- `ip/port`、`DataBase`、`User ID`、`Password`、`Max/Min Pool Size` 由 DBA 维护在配置中心
- 允许覆盖的 Druid 参数（仅举常用几项）：`maxWait`、`minEvictableIdleTimeMillis`、`maxEvictableIdleTimeMillis`、`keepAlive`
  - 设了 `minEvictableIdleTimeMillis` 时最好同步设 `maxEvictableIdleTimeMillis`（建议约 2 倍），并保持 `testWhileIdle=true`
- 不要在业务代码里硬编码完整 JDBC URL

## 路由与事务规则

- 未开启事务时：
  - 查询类 SQL 默认走读库
  - 修改 / 删除 / 写入 SQL 默认走写库
- 开启事务后：
  - 默认走写库
- 读库不可用时，`DAL` 可能回退到写库；这种行为是否允许，必须在模块文档中明确

## 多数据源与目录约束

```text
src/main/resources/mapper/
├── main/                # 主库 XML
├── mainOceanBase/       # OceanBase 只读 XML
└── workOrderTidb/       # TiDB XML
```

- 一个 Mapper / XML 只面向一个数据源
- 只读库目录禁止写 SQL
- 不把主库、OceanBase、TiDB 的 XML 混在一个目录中

## 跨项目数据库访问

若确实需要访问其他项目的数据库：

1. 先走数据库关联工单
2. 让 DBA / 配置中心把关联后的数据库挂到本项目配置下
3. 去掉 `DAL` 中自行设置的 `projectId/env`

不要通过“伪造其他项目 `projectId/env`”的方式偷接数据库。

## 常见问题

- `没有数据库配置，请先联系 DBA 申请配置`
  - 常见原因：数据库未配置、UK 错误、跨项目库未关联、手动 `projectId/env` 与配置中心不一致
- `can not fetch the cfgCenter real address` / `the env config is invalid`
  - 常见原因：环境值错误，或 Spring 占位符未解析
- 获取连接超时
  - 常见原因：连接池耗尽、连接未释放、并发过大
- 故障实例混入后偶发拿不到可用连接
  - 重点检查 `dal-new` 是否低于 `3.6.7`

## 文档要求

- `index.md` 写明模块依赖了哪些 `dbName`
- `interfaces.md` 写清：
  - 是否读写分离
  - 只读查询是否允许回写库
  - 跨库查询的一致性预期
  - 超时、回退和降级策略

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 适用语言 | 已确认当前是 Java 场景，未误套到其他语言 | ⬜ |
| 版本 | `dal-new` 使用 `3.6.7+` 或项目已验证版本 | ⬜ |
| 配置来源 | `tcbase.appName` / `tcbase.environment` 或统一配置来源清晰 | ⬜ |
| 数据源 | `dbName`、主库、读库、异构库职责明确 | ⬜ |
| Mapper 目录 | 已按数据源拆分 | ⬜ |
| 跨项目库 | 已走数据库关联，不靠手改 `projectId/env` | ⬜ |
| 文档 | 读写分离、回退和一致性策略已写入文档 | ⬜ |
