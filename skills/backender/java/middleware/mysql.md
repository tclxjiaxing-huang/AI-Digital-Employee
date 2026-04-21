# Java MySQL 兼容数据库与 MyBatis-Plus 接入规范

适用于 Java 后端服务接入 **MySQL 及其兼容数据库**，并使用 MyBatis、MyBatis-Plus 与 Druid 连接池完成单库或轻量接入。若存量模块已稳定使用 JPA、JdbcTemplate、HikariCP 或项目自研持久化封装，普通功能开发应优先沿用现状。

## 何时使用

- 新建 Java 后端服务需要落 MySQL 持久化
- 服务直接使用 MySQL 协议兼容库（如 OceanBase）做单库接入
- 存量服务需要统一 MyBatis / MyBatis-Plus 配置
- 需要明确 Mapper、XML、DO、Repository 的职责边界

## 核心选型

| 组件 | 推荐 | 说明 |
| ---- | ---- | ---- |
| JDBC Driver | MySQL 8.0.x | 与公司 MySQL 版本保持兼容 |
| ORM | MyBatis-Plus 3.5.7 | 新模块默认；存量模块可沿用当前持久化方案 |
| SQL 扩展 | MyBatis XML | 复杂查询、批量查询、跨表 SQL |
| 连接池 | Druid 1.2.16 | 新模块默认；存量模块可沿用当前连接池 |

## 兼容数据库说明

| 数据库 | 默认定位 | 使用方式 |
| ------ | -------- | -------- |
| MySQL | 主交易库 | 单库直连或通过 DAL |
| OceanBase | MySQL 协议兼容只读库 | 可按 MySQL 驱动接入，但默认只读 |
| TiDB | 分析 / 大宽表库 | 更推荐通过 DAL 管理，不建议把交易写路径直接落到 TiDB |

## 依赖示例

```xml
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
    <version>8.0.33</version>
</dependency>

<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-boot-starter</artifactId>
    <version>${mybatis-plus-boot-starter.version}</version>
</dependency>

<dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>druid-spring-boot-starter</artifactId>
    <version>${druid.version}</version>
</dependency>
```

## 单库配置示例

如果项目不走公司 DAL，多用于本地验证或单库服务：

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://127.0.0.1:3306/my_service?useUnicode=true&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    druid:
      initial-size: 5
      min-idle: 5
      max-active: 20
      max-wait: 60000
      validation-query: SELECT 1
      test-while-idle: true
      test-on-borrow: false
      test-on-return: false

mybatis-plus:
  mapper-locations: classpath*:mapper/**/*.xml
  type-aliases-package: com.company.project.entity
  configuration:
    map-underscore-to-camel-case: true
    cache-enabled: false
  global-config:
    db-config:
      logic-delete-field: isValid
      logic-delete-value: 0
      logic-not-delete-value: 1
```

## 连接参数基线

- JDBC URL 必须显式声明时区、字符集、SSL 策略与批量写入参数。
- 交易型 MySQL / OceanBase 连接至少要声明：
  - `connectTimeout`
  - `socketTimeout`
  - `rewriteBatchedStatements=true`
  - `allowPublicKeyRetrieval=true`（按环境需要）
- OceanBase 走 MySQL 协议兼容场景时，仍按只读链路评估超时和回退，不把它等同于主库。
- TiDB 如果直连，必须单独配置连接池与超时，禁止和交易主库共用同一 datasource 语义。

## MyBatis-Plus 配置约束

```java
@Configuration
public class MyBatisPlusConfig {

    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        interceptor.addInnerInterceptor(new PaginationInnerInterceptor(DbType.MYSQL));
        interceptor.addInnerInterceptor(new OptimisticLockerInnerInterceptor());
        return interceptor;
    }
}
```

- 简单 CRUD 优先使用 `BaseMapper<T>`。
- 复杂查询、批量更新、统计分析优先写 XML，不要把复杂 SQL 全塞进 Wrapper。
- 分页统一使用 `PaginationInnerInterceptor(DbType.MYSQL)`。
- 逻辑删除、乐观锁、自动填充等通用能力统一在 config 层开启。

## 代码边界

### DO / Mapper / Repository 职责

- `DO` 只负责数据库字段映射，不承载业务逻辑。
- `Mapper` 只负责 SQL 执行和结果集映射。
- `Repository` 负责领域对象与 DO 的转换，不要让 `Service` 直接返回 `DO`。

### 推荐结构

```text
src/main/java/com/company/project/
├── entity/                     # DO
├── mapper/                     # Mapper 接口
├── repository/                 # Repository 接口与实现
└── config/                     # MyBatisPlusConfig / DataSourceConfig

src/main/resources/
└── mapper/
    ├── main/
    └── report/
```

## SQL 规范

- 禁止 `SELECT *`，必须显式列出字段。
- 禁止循环内单条查询，优先批量查询。
- 禁止循环内单条插入，优先批量插入。
- 复杂筛选、排序、聚合必须补 explain 结果和索引说明。
- 所有模糊查询、时间范围查询、分页查询都要在接口文档里写清性能边界。

## 事务与性能

- 写操作统一在 Application / Service 层定义事务边界。
- 跨多个数据源不要默认使用分布式事务，优先 Outbox、事件驱动或补偿。
- 批量写入开启 `rewriteBatchedStatements=true`。
- 大分页、导出、报表查询优先走只读库或异步任务，不压主库。
- OceanBase 默认用于只读或大查询流量，不承担关键写事务。
- TiDB 适合报表、宽表、分析类查询，不要在交易热路径中混用复杂事务。

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| MySQL Driver | 已声明并与环境兼容 | ⬜ |
| 兼容库策略 | MySQL / OceanBase / TiDB 职责已明确 | ⬜ |
| Druid | 连接池参数已配置 | ⬜ |
| MyBatis-Plus | 分页与逻辑删除配置完成 | ⬜ |
| Mapper XML | 已按目录分类放置 | ⬜ |
| Repository 边界 | Service 不直接暴露 DO | ⬜ |
| 索引说明 | 核心查询有索引说明 | ⬜ |
