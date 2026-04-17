# Java ES 平台 / Elasticsearch 接入规范

适用于 Java 及其他语言服务接入公司搜索能力。**公司 ES 平台未提供通用 SDK**，接入路径即 HTTP 网关，因此**默认使用 HTTP 直连**（与 middleware 总览"未提供 SDK → 直连"原则一致）。只有在项目文档明确说明是 **自建 / 直连 ES 集群** 时，才按原生 ES 客户端接入。

## 何时使用

- 需要新增搜索索引、全文检索、聚合查询
- 需要写入公司 ES 平台
- 需要删除、补数、同步或重建索引

## 默认接入方式

公司内部文档表明，常见接入路径不是“应用直接拿原生 Java ES Client 连集群”，而是：

1. 申请索引前缀 / 权限工单
2. 在平台上定义索引字段
3. 在平台上配置查询模板
4. 使用平台提供的 HTTP API + Token 写入、查询、删除

因此：

- 默认不要主观引入 `RestHighLevelClient` 或 `Elasticsearch Java API Client`
- 默认不要假设自己直连 ES 节点
- 默认不要跳过平台字段定义直接写数据

## 平台接入前置步骤

- 提交工单（海外另有独立工单入口），审批完成后由平台建立索引前缀
- 按业务需求合理选择服务等级，保障等级越高可用性越高、成本也越高
- 在平台先定义索引字段，再开始写数据
- 若涉及查询模板，先在平台配置查询模板

### 管理入口

- 域名：`http://es.dss.17usoft.com`
- 主页 → 索引明细 → 批量删除 → 领导审批 → 平台执行（数据删除必须走此路径）
- 索引名必须使用平台生成的完整名称（带前缀后缀），**不要只用前缀写入**

注意：

- 字段类型变更或新增字段，在已有索引写过数据后 **不会自动作用到历史索引**
- 只有创建新索引后，新字段定义才会生效

## 写入接口

### 异步批量写入

```text
POST http://{host}/index/{index}/type/info/bulk
Header:
  Content-Type: application/json
  Authentication: {token}
Body: JSON 数组
```

- 性能较好
- 后端重启等异常场景下，可能丢少量数据
- 适合日志、监控等允许少量丢失的链路

### 同步批量写入

```text
POST http://{host}/index/{index}/type/info/bulk/sync
```

- 性能一般
- 对单条数据都不能容忍丢失的场景优先使用

### 写入规则

- 请求头需要 `Authentication: {token}`
- 请求体必须是 JSON 数组，即使只写一条也用数组
- 建议每批 `1000 ~ 1500` 条
- 若文档带 `id` 字段：
  - 已存在则更新
  - 不存在则插入
- 若平台配置了 `routingKey`：
  - `routingKey` 对应字段的值 **不能修改**
- 不要并发更新同一个 `id`

## 删除接口

按主键删除：

```text
DELETE http://{host}/index/{index}/type/info/{id}
Header:
  Content-Type: application/json
  Authentication: {token}
```

若索引配置了 `routingKey`，删除时必须带上 `routing` 参数：

```text
DELETE http://{host}/index/qk-test-xxx/type/info/15467?routing=yuuj0a-1nan-asd
```

批量删除走后台：主页 → 索引明细 → 批量删除 → 领导审批 → 平台执行。

`id` 为空且无 `routingKey` 的清理场景：邮件通知 ES 平台运维人员并抄送双方领导，由平台 SRE 走变更后执行，不要私自绕过。

## 文档要求

- `index.md` 写明：
  - 使用的是公司 ES 平台还是自管 ES 集群
  - 索引前缀 / 索引名称归属
  - 写入是走 `bulk` 还是 `bulk/sync`
- `interfaces.md` 写清：
  - `host`
  - `index`
  - `token` 来源
  - 字段定义前置要求
  - `id` / `routingKey` 规则
  - 批量大小
  - 删除规则
  - 失败重试和补偿方案

## 只有在以下场景才考虑原生 ES Client

- 项目文档已明确这是 **自建或直连** 的 ES 集群
- 服务不走公司 ES 平台 HTTP 网关
- 已知集群主版本并确认客户端兼容性

这类场景下，再按版本对齐：

| 集群版本 | 客户端建议 |
| ---- | ---- |
| ES 7.x | `RestHighLevelClient` |
| ES 8.x | `Elasticsearch Java API Client` |

但这是 **次级路径**，不是公司平台默认路径。

## 风险与降级

- 搜索失败时要明确是：
  - 返回空结果
  - 回退数据库精简查询
  - 提示稍后重试
- 写入失败时要明确：
  - 是否重试
  - 是否补数
  - 是否落补偿任务

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 接入路径 | 已确认是公司 ES 平台还是自建 / 直连集群 | ⬜ |
| 工单与权限 | 索引前缀、Token、平台权限已申请 | ⬜ |
| 字段定义 | 写入前已在平台定义字段 | ⬜ |
| 写入方式 | 已明确使用 `bulk` 还是 `bulk/sync` | ⬜ |
| 路由规则 | `id`、`routingKey` 约束已写清 | ⬜ |
| 文档 | `index.md` / `interfaces.md` 已同步更新 | ⬜ |
