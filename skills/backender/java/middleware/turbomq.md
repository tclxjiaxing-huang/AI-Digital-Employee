# Java TurboMQ 接入规范

适用于 Java 服务接入公司 TurboMQ。**Java 首选官方 SDK**；跨语言、不方便接入 SDK 或需要低成本消费的场景，**默认使用 HTTP 直连**（与 middleware 总览"未提供 SDK → 直连"原则一致）。

## 何时使用

- 需要生产 / 消费消息、定时消息、批量消息
- 北京 RabbitMQ 迁移至 TurboMQ 的兼容消费场景
- 跨语言（Python / Go / .NET 等）接入 TurboMQ

## 接入方式选择

| 场景 | 选择 | 说明 |
| ---- | ---- | ---- |
| Java 新模块 | **SDK** | `com.ly.turbomq:turbomq-client:4.2.5`（支持双中心、就近生产消费、定时消息） |
| Java 存量模块已用 SDK | SDK（跟随现状） | 不主观换成 HTTP |
| 跨语言 / 无 SDK | **HTTP 直连** | 生产：POST `/turbomq-http/message`；消费：自建 HTTP 接口 + 平台申请 url |
| .NET | HTTP 直连（官方不推荐 SDK） | `.NET` SDK 官方建议迁移到 HTTP |
| 对延迟敏感 | SDK | HTTP 本质仍封装 SDK，耗时略高 |

**禁止**：使用 Alibaba 原版 RocketMQ 客户端；TurboMQ 的 broker / nameserver 对原版有改动，会出现不可预知问题。

## 环境与 nameserver / HTTP 域名

| 环境 | SDK nameserver | HTTP 生产域名 | 后台 |
| ---- | ---- | ---- | ---- |
| 线下 QA | `mqnameserver.qa.17usoft.com:9876` | `http://mqs.dss.qa.17usoft.com/turbomq-http/message` | `http://mqs.dss.qa.17usoft.com/` |
| 线下 UAT | `mqnameserver.uat.17usoft.com:9876` | — | 同上 |
| 预发 | `mqnameserver.t.17usoft.com:9876` | `http://mqs.dss.t.17usoft.com/turbomq-http/message` | `http://mqs.dss.17usoft.com/` |
| 苏州线上 | `mqnameserver.17usoft.com:9876;mqnameserverbak.17usoft.com:9876` | `http://mqs.dss.17usoft.com/turbomq-http/message` | 同上 |
| 北京线上 | `bj.mqnameserver.17usoft.com:9876;bj.mqnameserverbak.17usoft.com:9876` | 同上 | 同上 |
| 海外 | — | `http://ap-southeast-1.mqs.dss.17usoft.com/turbomq-http/message` | — |

线上 nameserver **必须同时配置主备，两个分号分隔**，只配一个会失去高可用。

## Topic / 消费组申请规则

- QA / UAT：**无需申请**，直接声明即可
- 预发 / 线上：**必须申请**
  - Topic 名称包含 `_topic_`
  - 消费组名称包含 `_group_`
- 预发为单机版，低性能，**禁止跑生产数据 / 压测**

## SDK 方式（Java）

### 依赖

```xml
<dependency>
    <groupId>com.ly.turbomq</groupId>
    <artifactId>turbomq-client</artifactId>
    <version>4.2.5</version>
</dependency>
```

升级到 `4.2.5` 时需排除旧 `turbomq-common` / `turbomq-remoting` / `turbomq-client` 的残留版本，防止 `AbstractMethodError`。Docker 环境下禁止使用 `3.2.9` 以下版本。

### 生产者

```java
DefaultMQProducer producer = new DefaultMQProducer("your_producer_group");
producer.setNamesrvAddr("mqnameserver.17usoft.com:9876;mqnameserverbak.17usoft.com:9876");
producer.setRetryAnotherBrokerWhenNotStoreOK(true);
producer.start();

Message msg = new Message("BIZ_topic_xxx", "tagA", payload);
SendResult result = producer.send(msg);
```

- **一个 group 只创建一个 producer**，建议单例；频繁 `new` + `start()` / `shutdown()` 会重建 TCP 连接
- 默认消息体 ≤ 1MB（`maxMessageSize`），>4KB 自动 gzip 压缩
- 批量发送：`producer.setMaxMessageRecordsInOneBatch(≤256)`、`setMaxMessageSize(≤1MB)`；批量一次最多 256 条
- `fastjson` **禁止使用 1.x**（安全 bug），统一升级到 2.x

### 消费者（Push）

```java
DefaultMQPushConsumer consumer = new DefaultMQPushConsumer("your_group_xxx");
consumer.setNamesrvAddr("...");
consumer.setConsumeFromWhere(ConsumeFromWhere.CONSUME_FROM_LAST_OFFSET);
consumer.subscribe("BIZ_topic_xxx", "tagA || tagB");
consumer.registerMessageListener((MessageListenerConcurrently) (msgs, ctx) -> {
    try {
        // 幂等处理必做
        return ConsumeConcurrentlyStatus.CONSUME_SUCCESS;
    } catch (Exception e) {
        return ConsumeConcurrentlyStatus.RECONSUME_LATER;
    }
});
consumer.start();
```

- `ConsumeThreadMin / ConsumeThreadMax` 默认 20 / 64
- **订阅关系一致性**：同一 group 下所有实例订阅的 topic + tag 必须完全一致，否则会出现"互相拉对方消息"
- **幂等必做**：网络抖动、客户端扩缩容、broker 重启都可能重复消费
- 重试场景下消息 ID 会变化，重试 topic 以 `%RETRY%` 开头，不要用 msgId 判重

## HTTP 直连方式（跨语言 / 无 SDK 默认）

### 生产

```text
POST http://mqs.dss.{env}.17usoft.com/turbomq-http/message
     ?topic={topic}
     &tag={tag}
     &key={key}
     &md5={md5(body)}
     &nameServer=mqnameserver.{env}.17usoft.com:9876
     [&isBatch=true]
     [&delayTime={timestamp_ms}]

Header: Content-Type: application/octet-stream
Body:   原始字节；批量时为 JSON 数组转 bytes，例如 ["hello","world"]
```

关键约束：

- `md5` 必传，为 body 的 32 位小写 md5，服务端会校验，一致性不符返回 `SEND_MD5_ERROR`
- 消息体 ≤ 1MB，超限返回 `BODY_TOO_BIG`
- 批量 ≤ 256 条；`delayTime` 不能小于当前时间；定时消息不支持批发送
- 定时级别支持 `1s/5s/10s/30s/1m/2m/3m/4m/5m/6m/7m/8m/9m/10m/20m/30m/1h/2h`
- 返回 `{"msgId":"...","sendStatus":"SEND_OK"}`；失败需 **业务重试**（网络抖动频繁）

### 消费

1. 后台管理（`mqs.dss.{env}.17usoft.com/`）→ 申请 → URL 申请 → 选集群 / topic / 代理类型 / 消费地址 URL（例如 `http://your.domain/consume1`）
2. 业务提供一个 HTTP POST 接口接收推送

**普通项目** 参数：`message`（String 或 byte[]）、`topic`、`key`、`mqTag`、`messageId`、`proxyIp`
**批量消费** 参数：`messages`（JSON 数组）、`proxyIp`
**RabbitMQ 迁移专用** 参数：`message` / `tag` / `messageName`

```java
@PostMapping("/consume1")
@ResponseBody
public String consume(String message, String topic, String key, String messageId, String proxyIp) {
    try {
        // 幂等处理必做
        return "{\"responseCode\":0}";        // 消费成功
    } catch (Exception e) {
        return "{\"responseCode\":-1}";       // 非 0 代表失败 → 代理重试
    }
}
```

- 返回 `responseCode=0` 表示成功；**非 0 或超时都会触发代理重试**
- HTTP 消费同样需要 **幂等**
- 返回超时窗口由代理控制，接口应尽快返回并异步处理耗时逻辑

## 消息保留与兜底

- 非节假日：苏州 / 北京线上公共集群 **72 小时**；数据同步公共集群 **24 小时**
- 节假日：公共集群临时调至 24 小时；数据同步集群 12 小时；可能关闭部分消息轨迹查询
- 超出保留期只做友情支持，**不要把 MQ 当数据库长期堆积**
- 堆积超过 1000 条默认邮件告警，可在后台改阈值；微信告警需关注"同程报警"公众号并联系 BPS

## 文档要求

- `index.md`：写清使用 SDK 还是 HTTP、环境域名、双中心策略、是否跨机房
- `interfaces.md`：
  - 生产 topic / tag / key / 消息体格式 / 消息大小上限
  - 消费 group / 订阅 tag 表达式 / 是否批量消费
  - **幂等实现方案**（存储层 / 唯一键 / 分布式锁）
  - 失败重试策略与人工介入流程
  - 定时 / 延时消息是否使用、级别

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 接入方式 | 已按"无 SDK 默认直连"原则确认使用 SDK 还是 HTTP | ⬜ |
| 版本 | Java SDK `4.2.5`；禁用 alibaba 原版 RocketMQ 客户端 | ⬜ |
| nameserver | 线上主备同时配置，分号分隔 | ⬜ |
| 申请 | 线上 topic `_topic_` / group `_group_` 命名并完成审批 | ⬜ |
| 幂等 | 消费端幂等方案已落地 | ⬜ |
| 大小限制 | 消息 ≤ 1MB；批量 ≤ 256 条 | ⬜ |
| 订阅一致 | 同 group 多实例 topic + tag 完全一致 | ⬜ |
| fastjson | 不使用 1.x（安全 bug） | ⬜ |
| 文档 | `index.md` / `interfaces.md` 已同步 | ⬜ |
