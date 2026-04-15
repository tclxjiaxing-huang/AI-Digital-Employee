# Java TurboMQ 接入规范

适用于公司 Java 服务接入 TurboMQ 进行异步消息生产与消费。

## 何时使用

- 新增消息消费者或生产者
- 设计异步任务、事件驱动、削峰填谷链路
- 需要明确消息重试、幂等和告警策略

## 依赖与配置

```xml
<dependency>
    <groupId>com.ly.turbomq</groupId>
    <artifactId>turbomq-client</artifactId>
    <version>${turbomq-client.version}</version>
</dependency>
```

```properties
mq.server=${MQ_SERVER}
mq.group=${MQ_GROUP}
```

## 命名规范

```text
Topic:  {系统}_{业务域}_{事件名}_topic
Group:  {系统}_{服务}_{职责}_group

示例：
ai_service_workorder_created_topic
ai_service_prompt_index_group
```

## 生产者规范

```java
@Service
@RequiredArgsConstructor
public class PromptIndexProducer {

    private final ProducerBean producerBean;

    public void send(PromptIndexMessage message) {
        try {
            producerBean.send("ai_service_prompt_index_topic", JSON.toJSONString(message));
        } catch (Exception e) {
            throw new BusinessException(5002, "消息发送失败");
        }
    }
}
```

- 发送前必须定义消息体 schema、唯一业务键和重试语义。
- 发送失败要区分同步失败与下游消费失败。
- 关键业务消息优先配合 Outbox 或持久化重试。

## 消费者规范

```java
public abstract class BaseMqConsumer implements MQConsumer {

    @PostConstruct
    public void init() {
        consumerBean.initConsumer(getTopic(), getGroup(), this);
    }

    @Override
    public ConsumeStatus consume(Message message, ConsumeContext context) {
        try {
            return processMessage(message);
        } catch (Exception e) {
            log.error("消费消息异常 topic={} msgId={}", getTopic(), message.getMsgID(), e);
            return ConsumeStatus.RECONSUME_LATER;
        }
    }

    protected abstract ConsumeStatus processMessage(Message message);
}
```

- 消费逻辑必须幂等。
- 不得吞异常后返回成功。
- 反序列化失败、参数错误、业务失败要区分日志级别与是否重试。

## 幂等与重试

- 消息必须带业务唯一键，如 `orderNo`、`taskId`、`eventId`。
- 消费侧优先通过 Redis 锁、DB 幂等表或唯一索引做去重。
- 可重试异常返回 `RECONSUME_LATER`。
- 不可重试异常要记录告警并落库，避免无限重试。

## 文档要求

- `interfaces.md` 必须写清 topic、group、schema、重试策略、幂等键、失败补偿。
- `index.md` 必须标明该模块生产和消费了哪些事件。

## 监控与告警

- 消息发送失败数
- 消费失败数
- 消费重试次数
- 消费堆积量
- topic 处理时延
- 死信或人工补偿数

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| Topic/Group | 命名规范清晰 | ⬜ |
| Producer | 发送失败可感知 | ⬜ |
| Consumer | 幂等与重试策略明确 | ⬜ |
| Schema | 消息体结构已定义 | ⬜ |
| 告警 | 堆积与失败告警已配置 | ⬜ |
