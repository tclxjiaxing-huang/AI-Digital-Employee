# Java 监控与告警规范

基于 Spring Boot + Micrometer 的监控埋点和告警机制。

## 何时使用

- 配置应用监控埋点
- 设置告警规则和阈值
- 排查线上问题

---

## 一、监控埋点

### Micrometer 指标

```java
@Service
@RequiredArgsConstructor
public class UserService {

    private final MeterRegistry meterRegistry;

    // 计数器
    public void createUser(CreateUserRequest request) {
        Timer.Sample sample = Timer.start(meterRegistry);
        try {
            // 业务逻辑
            meterRegistry.counter("user.created.total", "status", "success").increment();
        } catch (Exception e) {
            meterRegistry.counter("user.created.total", "status", "error").increment();
            throw e;
        } finally {
            sample.stop(Timer.builder("user.create.time")
                .description("用户创建耗时")
                .tag("status", "success")
                .register(meterRegistry));
        }
    }

    // Gauge 监控对象
    private final AtomicInteger activeConnections = new AtomicInteger(0);

    @PostConstruct
    public void init() {
        meterRegistry.gauge("user.active.connections", activeConnections);
    }
}
```

### 健康检查

```java
@Component
public class CustomHealthIndicator implements HealthIndicator {

    @Resource
    private DataSource dataSource;

    @Override
    public Health health() {
        try {
            Connection conn = dataSource.getConnection();
            conn.close();
            return Health.up()
                .withDetail("database", "connected")
                .build();
        } catch (Exception e) {
            return Health.down()
                .withDetail("error", e.getMessage())
                .build();
        }
    }
}
```

### Actuator 配置

```yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus,metrics
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true
    tags:
      application: ${spring.application.name}
```

---

## 二、告警规则

### 告警分类

| 级别 | 说明 | 处理时效 |
|------|------|----------|
| P0 | 服务不可用 | 5 分钟内 |
| P1 | 核心功能异常 | 15 分钟内 |
| P2 | 非核心功能异常 | 1 小时内 |
| P3 | 性能下降/警告 | 下个工作日 |

### 告警阈值

```yaml
# 告警配置
alerts:
  # 系统级告警
  cpu:
    threshold: 80  # CPU 使用率 > 80%
    duration: 5m
    level: P2

  memory:
    threshold: 85  # 内存使用率 > 85%
    duration: 5m
    level: P2

  # 应用级告警
  error_rate:
    threshold: 1   # 错误率 > 1%
    duration: 1m
    level: P1

  latency_p99:
    threshold: 1000  # P99 延迟 > 1s
    duration: 5m
    level: P2

  # 业务级告警
  business_error:
    threshold: 10   # 业务错误数 > 10/min
    duration: 1m
    level: P1
```

---

## 三、日志告警

### 日志级别使用

```java
@Slf4j
@Service
public class UserService {

    public void createUser(CreateUserRequest request) {
        log.info("创建用户: username={}", request.username());

        try {
            // 业务逻辑
            log.info("用户创建成功: id={}", user.getId());
        } catch (BusinessException e) {
            log.warn("业务异常: code={}, message={}", e.getCode(), e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("创建用户失败: username={}", request.username(), e);
            throw e;
        }
    }
}
```

### 告警日志特征

- `WARN` + 业务异常 = 需要关注
- `ERROR` + 堆栈 = 立即处理
- `ERROR` + 无堆栈 = 记录但不告警

---

## 四、告警通知

### 通知渠道

| 渠道 | 用途 |
|------|------|
| 企业微信 | P0/P1 告警 |
| 钉钉 | P2/P3 告警 |
| 邮件 | 告警汇总日报 |
| 短信 | 深夜 P0 告警 |

### 告警内容格式

```
【P1 告警】用户服务异常

服务: tcwlservice-kf-wow-api
环境: product
时间: 2024-01-15 10:30:00
指标: 错误率 5.2% (阈值 1%)
持续: 3 分钟
负责人: @xxx
链接: [监控大盘](url)
```
