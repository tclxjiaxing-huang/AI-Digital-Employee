# Java Redis 接入规范

适用于 Java 服务接入公司 Redis。具体接入方式以 **公司官方文档** 和 **项目现状** 为准，常见形态包括：

- 公司缓存组件 / 封装（按天眼标识自动取配置）
- 项目既有 Redis 基础库
- `Redisson`、`StringRedisTemplate`、Lettuce 等现有客户端

公司 Redis 默认通过 **天眼标识 + 公司缓存组件** 自动获取连接信息；若项目语言无对应 SDK，或项目明确是直连 Redis，则按 middleware 总览"未提供 SDK → 直连"原则使用语言原生客户端。

## 何时使用

- 做缓存、分布式锁、幂等、限流、计数器
- 接入公司 Redis 实例或复用已有 Redis
- 需要明确 key 规范、配置来源和降级策略

## 核心原则

- 不把 `Redisson` 写成公司 Redis 的唯一标准接法。
- 先看项目是否已有公司缓存组件、公共封装或既有客户端，普通功能开发优先跟随现状。
- 若项目明确使用公司缓存组件，则遵循该组件的配置和 API，不额外引入第二套 Redis 客户端。
- 若项目明确使用 `Redisson` / `StringRedisTemplate` / Lettuce，则继续沿用，不隐式切换。

## 公司缓存组件路径（常见内部方案）

内部文档显示，部分 Java 项目通过 **天眼标识 + 统一配置** 自动获取 Redis 连接信息。

### 申请与关联

- 新 Redis：走平台“申请 Redis”
- 访问已有 Redis：走“关联 Redis”
- 组件按天眼标识自动拉取 Redis 连接配置

### 本地配置

部分项目会在 `src/main/resources/tcbase.properties` 中配置：

```properties
tcbase.appName=your.app.uk
tcbase.environment=${deployEnv}
```

### 示例依赖与 API

以下示例来自内部文档中的一种公司缓存组件用法，仅作为 **公司内部封装存在的证明**；具体 artifact 和版本以业务线现状为准：

```xml
<dependency>
    <groupId>com.ly.base</groupId>
    <artifactId>tcwireless-jcomponent-cache</artifactId>
    <version>0.1.1-Alpha.fj</version>
</dependency>
```

```java
CacheHelper.set("key", "value");
String value = CacheHelper.get("key");
```

若项目已采用这种公司缓存组件，普通需求不要为了统一风格改成 `Redisson`。

**版本兼容**：升级 `configcenterclient 6.2.x` 时，`tcwireless-jcomponent-cache` 必须 `≥ 3.1.6`，否则可能出现 cache 组件连接失败；同时 `dal-new ≥ 3.5.3`。

## Redisson / 通用客户端路径

如果当前模块已经采用 `Redisson` 或计划在 **明确允许** 的新模块中使用 `Redisson`，可参考如下配置思路：

```yaml
app:
  redisson:
    name: ${spring.application.name}
    address: ${REDIS_ADDRESS}
    password: ${REDIS_PASSWORD:}
    database: 0
    timeout: 3000
    connect-timeout: 10000
```

```java
@Configuration
public class RedissonConfig {

    @Bean
    public RedissonClient redissonClient(AppRedisProperties properties) {
        Config config = new Config();
        config.useSingleServer()
            .setAddress(properties.getAddress())
            .setPassword(properties.getPassword())
            .setDatabase(properties.getDatabase());
        return Redisson.create(config);
    }
}
```

这条路径只适用于：

- 当前模块已经在用 `Redisson`
- 项目明确允许新模块直接使用 `Redisson`
- 没有更高优先级的公司缓存组件或项目公共封装

## Key 规范

```text
{系统}:{模块}:{用途}:{业务主键}

示例：
wow:prompt:detail:12345
wow:order:lock:ORDER_20260414_001
wow:user:ratelimit:10001
```

- key 必须带系统和模块前缀
- TTL 必须显式定义
- 锁、限流、幂等 key 与普通缓存 key 分开命名

## 降级与失败处理

- Redis 不可用时，不要默认让普通缓存失败拖垮主链路
- 对缓存读取失败，可记录日志后回源 DB
- 对锁、限流、幂等等强依赖场景，要在 `interfaces.md` 中明确：
  - 失败返回
  - 降级放行
  - 补偿或人工介入

## 文档要求

- `index.md` 写清当前模块使用的是：
  - 公司缓存组件
  - `Redisson`
  - `StringRedisTemplate` / Lettuce
  - 或项目自研封装
- `interfaces.md` 写清缓存、锁、限流、幂等的 TTL、失败处理和降级策略

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 接入方式 | 已确认当前模块采用公司缓存组件、既有封装还是现有客户端 | ⬜ |
| 跟随现状 | 未把 `Redisson` 当成唯一标准强推替换 | ⬜ |
| 配置来源 | 天眼标识、配置中心、环境变量来源清晰 | ⬜ |
| Key 规范 | 系统 / 模块前缀齐全 | ⬜ |
| TTL | 已显式设置 | ⬜ |
| 降级 | 已定义失败处理策略 | ⬜ |
