# Java Redis 接入规范

适用于公司 Java 服务通过 Redisson 接入 Redis。

## 何时使用

- 做缓存、分布式锁、幂等、限流、计数器
- 接入 Redis 集群或单节点
- 需要统一 Redis key 规范与失败降级策略

## 适用策略

- **新模块默认**：可优先统一到 `RedissonClient`。
- **存量维护**：若模块已稳定使用 `StringRedisTemplate`、Lettuce 或项目自研封装，普通功能开发默认跟随现状，不强制切换客户端。
- **迁移单列**：Redis 客户端替换应作为显式迁移任务处理。
- Redis 配置从环境变量或配置中心加载，禁止硬编码密码与地址。

## 配置示例

```yaml
app:
  redisson:
    name: ${spring.application.name}
    address: ${REDIS_ADDRESS}
    password: ${REDIS_PASSWORD:}
    database: 0
    timeout: 3000
    connect-timeout: 10000
    pool-size: 64
    min-idle-size: 24
```

```java
@Configuration
public class RedissonConfig {

    @Bean
    public RedissonClient redissonClient(AppRedisProperties properties) {
        Config config = new Config();
        config.setCodec(new JsonJacksonCodec());
        config.useSingleServer()
            .setAddress(properties.getAddress())
            .setPassword(properties.getPassword())
            .setDatabase(properties.getDatabase())
            .setConnectionPoolSize(properties.getPoolSize())
            .setConnectionMinimumIdleSize(properties.getMinIdleSize())
            .setConnectTimeout(properties.getConnectTimeout())
            .setTimeout(properties.getTimeout())
            .setRetryAttempts(3)
            .setRetryInterval(1500);
        return Redisson.create(config);
    }
}
```

## Key 规范

```text
{系统}:{模块}:{用途}:{业务主键}

示例：
wow:prompt:detail:12345
wow:order:lock:ORDER_20260414_001
wow:user:ratelimit:10001
```

- key 名必须带系统和模块前缀。
- TTL 必须显式定义，禁止默认永久缓存业务数据。
- 锁、计数器、限流 key 要与普通缓存 key 分开命名。

## 常用模式

### 缓存

- 读多写少：`RBucket`。
- Hash 结构：`RMap`。
- 排行/去重：`RScoredSortedSet` / `RSet`。

### 分布式锁

- 幂等、重复提交、任务抢占统一使用 `RLock`。
- 必须设置等待时间与租约时间。
- 释放锁前检查 `isHeldByCurrentThread()`。

### 限流

- API 限流统一使用 `RRateLimiter`。
- 限流 key 需包含接口名与用户或租户标识。

## 降级策略

- Redis 不可用时，核心写链路不能因为缓存失败直接中断，除非该 Redis 能力本身就是强依赖幂等或锁。
- 对缓存读取失败，应记录 `WARN` 或 `ERROR` 并走 DB 回源。
- 对锁、幂等、限流失败，应在 `interfaces.md` 中明确是降级放行还是失败返回。

## 监控与告警

- 连接池活跃连接数
- Redis 操作错误率
- keyspace miss rate
- 锁竞争失败数
- 限流触发数
- 慢命令数量

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 客户端 | 新模块可使用 RedissonClient；存量模块沿用现有客户端 | ⬜ |
| 配置来源 | 环境变量或配置中心 | ⬜ |
| Key 规范 | 系统/模块前缀齐全 | ⬜ |
| TTL | 已显式设置 | ⬜ |
| 降级 | 已定义失败策略 | ⬜ |
