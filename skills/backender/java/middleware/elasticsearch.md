# Java Elasticsearch 接入规范

适用于 Java 服务接入 Elasticsearch 做检索、聚合、向量或全文搜索。

## 何时使用

- 业务需要全文检索、复杂过滤、聚合分析
- 需要建立搜索索引并与主库做最终一致同步
- 需要为搜索链路定义降级、重试和监控规则

## 客户端选型

必须与目标集群主版本对齐，不允许主观猜测版本。

| 集群版本 | 客户端建议 | 说明 |
| ---- | ---- | ---- |
| ES 7.x 存量集群 | `RestHighLevelClient` | 遗留项目常见方案 |
| ES 8.x | `Elasticsearch Java API Client` | 新项目优先 |

- 同一个服务只允许选一种客户端。
- 选型结果必须写入模块 `index.md` 和 `interfaces.md`。

## 依赖示例

### ES 7.x

```xml
<dependency>
    <groupId>org.elasticsearch.client</groupId>
    <artifactId>elasticsearch-rest-high-level-client</artifactId>
    <version>${elasticsearch.version}</version>
</dependency>
```

### ES 8.x

```xml
<dependency>
    <groupId>co.elastic.clients</groupId>
    <artifactId>elasticsearch-java</artifactId>
    <version>${elasticsearch.version}</version>
</dependency>
```

## 配置原则

```yaml
app:
  elasticsearch:
    endpoints: ${ES_ENDPOINTS}
    username: ${ES_USERNAME:}
    password: ${ES_PASSWORD:}
    connect-timeout-ms: 1000
    socket-timeout-ms: 3000
    max-conn-total: 50
    max-conn-per-route: 10
```

- 地址、账号、密码全部从环境变量或配置中心读取。
- 明确连接超时、读超时、最大连接数。
- 搜索不可用时必须有降级策略，不允许整个主链路被 ES 拖垮。

## 索引规范

```text
{系统}-{领域}-{环境}-v{版本}

示例：
wow-prompt-test-v1
wow-workorder-product-v3
```

- 索引 mapping 与 analyzer 必须版本化管理。
- 索引变更禁止直接覆盖线上索引，优先 alias + reindex。
- 搜索文档对象与 DB DO 分离，单独定义 `IndexDocument`。

## 数据同步模式

- 主库写入成功后异步写 ES，默认最终一致。
- 不要在控制器里同步写 ES。
- 索引构建、重建、补数应通过 MQ / Job / Batch 执行。

## 查询与批量写入

- 简单检索：term / match / bool 查询。
- 大批量写入：统一走 bulk API。
- 分页优先 `search_after`，深分页避免直接 `from + size`。
- 聚合查询必须限制 bucket 数量，避免打爆集群。

## 降级策略

- 搜索失败时，可回退数据库精简查询或返回“稍后重试”。
- 索引写入失败时，消息入重试队列或补偿任务。
- 集群健康降到 yellow / red 的处理策略要写入 `interfaces.md`。

## 监控与告警

- 请求成功率与错误率
- 查询 P95 / P99 延迟
- bulk 失败条数
- 索引积压量
- 集群健康状态
- 线程池拒绝数

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 版本对齐 | 客户端与集群主版本一致 | ⬜ |
| 配置来源 | 环境变量或配置中心 | ⬜ |
| 索引命名 | 版本化且可迁移 | ⬜ |
| 同步链路 | 主库与 ES 最终一致策略明确 | ⬜ |
| 降级 | 搜索失败有回退方案 | ⬜ |
