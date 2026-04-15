# Java 后端开发 Skill

> AI 数字员工 - Java 后端服务开发工作流（版本路由入口）

## 适用范围

本 Skill 是 Java 后端的 **版本路由入口**；在读取本文件前，必须已完成 `rules/java/java.md` 的版本检测。

- **Java 8 / 11**：读取 `skills/backender/java/java8/SKILL.md`
- **Java 17+**：读取 `skills/backender/java/java17/SKILL.md`

本文件不包含任何版本特定的代码示例或技术栈约束，避免对特定版本产生误导。

## 版本路由

```text
rules/java/java.md（版本检测）
    ↓
┌───────────────────────┐
│ Java 8 / 11           │ → rules/java8/*
│                       │ → skills/backender/java/java8/SKILL.md
├───────────────────────┤
│ Java 17+              │ → rules/java17/*
│                       │ → skills/backender/java/java17/SKILL.md
└───────────────────────┘
    ↓
共享补充材料（按需加载）：
  - skills/backender/java/project-structure.md     — 项目结构
  - skills/backender/java/database.md              — 数据库设计
  - skills/backender/java/alerting.md              — 监控告警
  - skills/backender/java/middleware.md             — 中间件总览
  - skills/backender/java/middleware/*.md           — 各中间件详细接入
  - skills/backender/java/springboot/              — Spring Boot 专项
```

## 共享材料说明

以下文件与 Java 版本无关，在 Java 8 和 Java 17 工作流中均可按需加载：

| 文件                     | 说明                                                      |
| ------------------------ | --------------------------------------------------------- |
| `project-structure.md`   | Java 项目目录结构 + DDD 模块化                            |
| `database.md`            | MySQL 数据库设计（命名、表结构、索引、迁移）              |
| `alerting.md`            | 基于 Spring Boot + Micrometer 的监控告警                  |
| `middleware.md`          | 公司内部中间件总览（DAL / DSF / TurboMQ / Redisson / ES） |
| `middleware/*.md`        | 各中间件详细接入文档                                      |
| `springboot/SKILL.md`    | Spring Boot 架构模式与 API 设计                           |
| `springboot/security.md` | Spring Security 安全规范                                  |
| `springboot/tdd.md`      | Spring Boot 测试驱动开发                                  |

# Java 后端开发 Skill

> AI 数字员工 - Java 后端服务开发工作流

## 适用范围

- 本 Skill 适用于所有 Java 后端项目。
- 在读取本 Skill 前，必须先执行 `rules/java/java.md` 中的版本检测。
- **Java 8/11**：加载 `rules/java8/`，后续代码示例以 Java 8 语法为准。
- **Java 17+**：加载 `rules/java17/`，以 Java 17 语法为准。

## 何时使用

当你需要开发 Java 后端服务时使用此 Skill：

- 维护现有的 Java 8 微服务
- 维护现有的 Java 8 系统（wow 等项目）
- 在已确认的 Java 8 公司栈内进行开发

## 技术栈硬约束

| 组件         | 版本     | 说明                                           |
| ------------ | -------- | ---------------------------------------------- |
| Java         | 8        | 主要版本，禁止使用 Java 17+ 新特性             |
| Spring Boot  | 2.4.4    | 核心框架                                       |
| MyBatis-Plus | 3.5.7    | **ORM 框架，禁止使用 Spring Data JPA**         |
| Druid        | 1.2.16   | 数据库连接池                                   |
| Redisson     | 3.24.3   | **Redis 客户端，禁止使用 StringRedisTemplate** |
| TurboMQ      | 4.2.5    | 公司内部消息队列                               |
| DSF          | 2.5.11   | 公司内部服务框架                               |
| S3 SDK       | 1.12.322 | 文件存储                                       |

---

## 一、项目结构

### 标准目录结构

```
src/main/java/com/company/project/
├── Application.java              # 启动类
├── config/                       # 配置类
│   ├── RedissonConfig.java       # Redisson 配置
│   ├── DALConfig.java            # DAL 多数据源配置
│   └── WebMvcConfig.java         # Web 配置
├── controller/                   # 控制器层
├── service/                      # 服务接口
│   └── impl/                     # 服务实现
├── manager/                      # 外部服务调用（CRM/LLM 等）
├── mapper/                       # MyBatis Mapper 接口
├── entity/                       # 实体类（DO）
├── dto/                          # 数据传输对象
│   ├── request/                  # 请求 DTO
│   └── response/                 # 响应 DTO
├── common/                       # 公共组件
│   ├── Result.java               # 统一响应
│   ├── BaseDO.java               # 基础实体
│   └── ErrorCode.java            # 错误码枚举
├── exception/                    # 异常处理
│   ├── BusinessException.java
│   └── GlobalExceptionHandler.java
└── util/                        # 工具类
```

### Maven 依赖（必须完整）

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>2.4.4</version>
</parent>

<properties>
    <java.version>1.8</java.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <mybatis-plus-boot-starter.version>3.5.7</mybatis-plus-boot-starter.version>
    <redisson.version>3.24.3</redisson.version>
    <druid.version>1.2.16</druid.version>
    <hutool.version>5.7.9</hutool.version>
    <pb-common.version>1.32.1-RELEASE</pb-common.version>
    <dal-new.version>3.6.6</dal-new.version>
</properties>

<dependencies>
    <!-- Spring Boot 必要组件 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>

    <!-- MyBatis-Plus（禁止使用 JPA） -->
    <dependency>
        <groupId>com.baomidou</groupId>
        <artifactId>mybatis-plus-boot-starter</artifactId>
        <version>${mybatis-plus-boot-starter.version}</version>
    </dependency>

    <!-- Druid 连接池 -->
    <dependency>
        <groupId>com.alibaba</groupId>
        <artifactId>druid-spring-boot-starter</artifactId>
        <version>${druid.version}</version>
    </dependency>

    <!-- Redisson（禁止 StringRedisTemplate） -->
    <dependency>
        <groupId>org.redisson</groupId>
        <artifactId>redisson-spring-boot-starter</artifactId>
        <version>${redisson.version}</version>
    </dependency>

    <!-- 公司内部组件 -->
    <dependency>
        <groupId>com.ly.pb</groupId>
        <artifactId>pb-common</artifactId>
        <version>${pb-common.version}</version>
    </dependency>
    <dependency>
        <groupId>com.ly.dal</groupId>
        <artifactId>dal-new</artifactId>
        <version>${dal-new.version}</version>
    </dependency>

    <!-- 工具库 -->
    <dependency>
        <groupId>cn.hutool</groupId>
        <artifactId>hutool-all</artifactId>
        <version>${hutool.version}</version>
    </dependency>

    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <version>1.18.32</version>
        <scope>provided</scope>
    </dependency>
</dependencies>

<repositories>
    <repository>
        <id>nexus</id>
        <name>ly's repository</name>
        <url>https://nexus.17usoft.com/repository/mvn-all/</url>
    </repository>
</repositories>
```

---

## 二、MyBatis-Plus 全流程规范

### 2.1 实体类定义（DO）

**必须继承 BaseDO**，禁止使用 JPA 注解。

```java
@Data
public abstract class BaseDO implements Serializable {

    @TableId(type = IdType.INPUT)
    private Long id;

    @TableField("create_time")
    private LocalDateTime createTime;

    @TableField("update_time")
    private LocalDateTime updateTime;

    @TableField("create_by")
    private String createBy;

    @TableField("update_by")
    private String updateBy;

    @TableLogic
    @TableField("is_valid")
    private Integer isValid;
}
```

**业务实体类示例：**

```java
@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "prompt_data", autoResultMap = true)
public class PromptDataDO extends BaseDO {

    @TableField("prompt_name")
    private String promptName;

    @TableField("prompt_content")
    private String promptContent;

    @TableField("prompt_type")
    private Integer promptType;

    @EnumValue
    @TableField("status")
    private PromptStatusEnum status;

    @TableField("scene")
    private String scene;
}
```

**枚举字段处理（@EnumValue）：**

```java
public enum PromptStatusEnum {
    DRAFT(0, "草稿"),
    ONLINE(1, "上线"),
    OFFLINE(2, "下线");

    @EnumValue
    private final Integer code;
    private final String desc;

    PromptStatusEnum(Integer code, String desc) {
        this.code = code;
        this.desc = desc;
    }
}
```

### 2.2 Mapper 接口

```java
public interface PromptDataMapper extends BaseMapper<PromptDataDO> {

    /**
     * 自定义查询（XML）
     */
    List<PromptDataDO> selectByScene(@Param("scene") String scene);

    /**
     * 分页查询（XML）
     */
    IPage<PromptDataDO> selectByStatus(IPage<PromptDataDO> page, @Param("status") Integer status);
}
```

### 2.3 Mapper XML

**必须按数据源分类放置**，XML 放在 `resources/mapper/` 下对应的数据源目录。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN" "http://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="com.ly.wow.mapper.PromptDataMapper">

    <!-- 结果映射 -->
    <resultMap id="BaseResultMap" type="com.ly.wow.entity.PromptDataDO">
        <id column="id" property="id"/>
        <result column="prompt_name" property="promptName"/>
        <result column="prompt_content" property="promptContent"/>
        <result column="prompt_type" property="promptType"/>
        <result column="status" property="status"/>
        <result column="scene" property="scene"/>
        <result column="create_time" property="createTime"/>
        <result column="update_time" property="updateTime"/>
    </resultMap>

    <!-- 基础列 -->
    <sql id="Base_Column_List">
        id, prompt_name, prompt_content, prompt_type, status, scene,
        create_time, update_time, create_by, update_by, is_valid
    </sql>

    <!-- 自定义查询 -->
    <select id="selectByScene" resultMap="BaseResultMap">
        SELECT <include refid="Base_Column_List"/>
        FROM prompt_data
        WHERE is_valid = 1 AND scene = #{scene}
        ORDER BY create_time DESC
    </select>

    <!-- 分页查询 -->
    <select id="selectByStatus" resultMap="BaseResultMap">
        SELECT <include refid="Base_Column_List"/>
        FROM prompt_data
        WHERE is_valid = 1 AND status = #{status}
        ORDER BY create_time DESC
    </select>

</mapper>
```

### 2.4 CRUD 规范

```java
@Service
@RequiredArgsConstructor
public class PromptDataService {

    private final PromptDataMapper promptDataMapper;

    /**
     * 条件查询单个
     */
    public PromptDataDO findById(Long id) {
        return promptDataMapper.selectById(id);
    }

    /**
     * 条件查询列表
     */
    public List<PromptDataDO> findByScene(String scene) {
        return promptDataMapper.selectByScene(scene);
    }

    /**
     * 分页查询
     */
    public IPage<PromptDataDO> pageByStatus(Integer status, int current, int size) {
        IPage<PromptDataDO> page = new Page<>(current, size);
        return promptDataMapper.selectByStatus(page, status);
    }

    /**
     * 新增
     */
    @Transactional(rollbackFor = Exception.class)
    public Long save(PromptDataDO promptData) {
        promptData.setCreateTime(LocalDateTime.now());
        promptData.setUpdateTime(LocalDateTime.now());
        promptDataMapper.insert(promptData);
        return promptData.getId();
    }

    /**
     * 更新
     */
    @Transactional(rollbackFor = Exception.class)
    public boolean update(PromptDataDO promptData) {
        promptData.setUpdateTime(LocalDateTime.now());
        return promptDataMapper.updateById(promptData) > 0;
    }

    /**
     * 逻辑删除
     */
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteById(Long id) {
        return promptDataMapper.deleteById(id) > 0;
    }

    /**
     * 批量新增
     */
    @Transactional(rollbackFor = Exception.class)
    public void batchSave(List<PromptDataDO> list) {
        list.forEach(item -> {
            item.setCreateTime(LocalDateTime.now());
            item.setUpdateTime(LocalDateTime.now());
        });
        promptDataMapper.insertBatchSomeColumn(list);
    }
}
```

### 2.5 分页插件配置

```java
@Configuration
public class MyBatisPlusConfig {

    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        // 分页插件
        interceptor.addInnerInterceptor(new PaginationInnerInterceptor());
        // 乐观锁插件（如需）
        interceptor.addInnerInterceptor(new OptimisticLockerInnerInterceptor());
        return interceptor;
    }
}
```

### 2.6 多数据源配置

参考 `skills/backender/java/middleware.md` 中的 DAL 配置。

```properties
# application.properties
app.dal.primary=MyServiceDb
app.dal.datasource.MyServiceDb.dbName=MyServiceDb
app.dal.datasource.MyServiceDb_ob.dbName=MyServiceDb_ob
```

**XML 按数据源放置：**

```
resources/mapper/
├── main/                    # 主库 TECSCLittleWow
│   ├── UserMapper.xml
│   └── PromptDataMapper.xml
├── mainOceanBase/           # OceanBase TECSCLittleWow_ob
│   ├── AgentExecutionLogOBMapper.xml
│   └── RagDocumentOBMapper.xml
└── workOrderTidb/          # TiDB
    └── WorkOrderCommonMapper.xml
```

### 2.7 性能优化规范

| 规范                                  | 说明               |
| ------------------------------------- | ------------------ |
| 使用 `selectBatchIds` 批量查询        | 禁止循环内单条查询 |
| 使用 `insertBatchSomeColumn` 批量插入 | 禁止循环内单条插入 |
| 使用 `selectByMap` 条件查询           | 避免复杂 SQL       |
| 避免 `SELECT *`                       | 必须指定字段       |
| 合理使用索引                          | 遵循最左前缀原则   |

---

## 三、Redisson 完整使用规范

**硬约束：禁止使用 StringRedisTemplate，必须使用 RedissonClient。**

### 3.1 配置

```java
@Configuration
public class RedissonConfig {

    @Bean
    public RedissonClient redissonClient() {
        Config config = new Config();
        config.useSingleServer()
            .setAddress("redis://127.0.0.1:6379")
            .setPassword("password")
            .setDatabase(0)
            .setConnectionPoolSize(64)
            .setConnectionMinimumIdleSize(24)
            .setConnectTimeout(10000)
            .setTimeout(3000)
            .setRetryAttempts(3)
            .setRetryInterval(1500);
        return Redisson.create(config);
    }
}
```

### 3.2 缓存使用（RBucket）

```java
@Service
@RequiredArgsConstructor
public class CacheService {

    private final RedissonClient redissonClient;
    private static final Duration CACHE_TTL = Duration.ofHours(1);

    /**
     * 缓存对象
     */
    public <T> void set(String key, T value, Duration ttl) {
        RBucket<T> bucket = redissonClient.getBucket(key);
        bucket.set(value, ttl != null ? ttl : CACHE_TTL);
    }

    /**
     * 获取缓存
     */
    public <T> T get(String key, Class<T> type) {
        RBucket<T> bucket = redissonClient.getBucket(key);
        return bucket.get();
    }

    /**
     * 删除缓存
     */
    public void delete(String key) {
        redissonClient.getBucket(key).delete();
    }

    /**
     * 存在判断
     */
    public boolean exists(String key) {
        return redissonClient.getBucket(key).isExists();
    }
}
```

### 3.3 分布式锁（RLock）

**场景：防止重复提交、接口幂等、任务抢锁。**

```java
@Service
@RequiredArgsConstructor
public class LockService {

    private final RedissonClient redissonClient;

    /**
     * 尝试获取锁（最常用模式）
     * @param lockKey 锁的 key
     * @param waitTime 等待时间
     * @param leaseTime 持有时间
     * @param task 持有锁后执行的业务逻辑
     * @return true-获取锁成功并执行完成，false-未获取到锁
     */
    public boolean tryLock(String lockKey, long waitTime, long leaseTime, Runnable task) {
        RLock lock = redissonClient.getLock(lockKey);
        boolean locked = false;
        try {
            locked = lock.tryLock(waitTime, leaseTime, TimeUnit.SECONDS);
            if (locked) {
                task.run();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            if (locked && lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
        return locked;
    }

    /**
     * 防止重复提交（推荐用法）
     */
    public boolean preventDuplicateSubmit(String businessKey, int expireSeconds) {
        String lockKey = "submit:lock:" + businessKey;
        RLock lock = redissonClient.getLock(lockKey);
        return lock.tryLock(0, expireSeconds, TimeUnit.SECONDS);
    }
}
```

**业务使用示例：**

```java
@Service
@RequiredArgsConstructor
public class OrderService {

    private final LockService lockService;

    public void createOrder(String orderNo, CreateOrderRequest request) {
        // 1. 获取分布式锁，防止重复提交
        boolean locked = lockService.tryLock("order:create:" + orderNo, 5, 30, () -> {
            // 2. 执行业务逻辑
            doCreateOrder(orderNo, request);
        });

        if (!locked) {
            throw new BusinessException(ErrorCode.ORDER_DUPLICATE_SUBMIT);
        }
    }
}
```

### 3.4 限流（RRateLimiter）

**场景：接口限流、防刷。**

```java
@Service
@RequiredArgsConstructor
public class RateLimitService {

    private final RedissonClient redissonClient;

    /**
     * 限流检查
     * @param key 限流 key
     * @param rate 速率
     * @param rateInterval 时间间隔（秒）
     * @return true-允许通过，false-被限流
     */
    public boolean tryAcquire(String key, long rate, long rateInterval) {
        RRateLimiter limiter = redissonClient.getRateLimiter(key);
        // 初始化（只执行一次）
        limiter.trySetRate(RateType.OVERALL, rate, rateInterval, RateIntervalUnit.SECONDS);
        return limiter.tryAcquire();
    }

    /**
     * 接口限流（每分钟 100 次）
     */
    public void checkApiLimit(String apiName, String userId) {
        String key = "ratelimit:api:" + apiName + ":" + userId;
        if (!tryAcquire(key, 100, 60)) {
            throw new BusinessException(ErrorCode.RATE_LIMIT_EXCEEDED);
        }
    }
}
```

### 3.5 消息队列（分布式的 RTopic）

**注意：公司内部使用 TurboMQ（参考 middleware.md），此处为 Redisson 内置消息。**

```java
@Service
@RequiredArgsConstructor
public class MessagePublisher {

    private final RedissonClient redissonClient;

    public void publish(String topic, Object message) {
        RTopic rTopic = redissonClient.getTopic(topic);
        rTopic.publish(message);
    }
}

@Service
@RequiredArgsConstructor
public class MessageConsumer {

    private final RedissonClient redissonClient;

    @PostConstruct
    public void subscribe() {
        RTopic topic = redissonClient.getTopic("my-topic");
        topic.addListener(String.class, (channel, msg) -> {
            log.info("收到消息: {}", msg);
            // 处理消息
        });
    }
}
```

### 3.6 集合操作（RMap/RList/RSet）

```java
@Service
@RequiredArgsConstructor
public class CollectionService {

    private final RedissonClient redissonClient;

    /**
     * 缓存 Hash
     */
    public void putHash(String key, String field, Object value) {
        RMap<String, Object> map = redissonClient.getMap(key);
        map.put(field, value);
    }

    public Object getHash(String key, String field) {
        RMap<String, Object> map = redissonClient.getMap(key);
        return map.get(field);
    }

    /**
     * 分布式计数器
     */
    public long increment(String key) {
        RAtomicLong counter = redissonClient.getAtomicLong(key);
        return counter.incrementAndGet();
    }
}
```

---

## 四、API 开发规范

### 4.1 控制器

```java
@RestController
@RequestMapping("/api/v1/prompts")
@RequiredArgsConstructor
public class PromptDataController {

    private final PromptDataService promptDataService;

    @GetMapping("/{id}")
    public Result<PromptDataResponse> getById(@PathVariable Long id) {
        PromptDataDO promptData = promptDataService.findById(id);
        if (promptData == null) {
            return Result.fail(ErrorCode.DATA_NOT_FOUND.getCode(), "数据不存在");
        }
        return Result.success(PromptDataResponse.from(promptData));
    }

    @PostMapping
    public Result<Long> create(@Valid @RequestBody CreatePromptRequest request) {
        Long id = promptDataService.save(request.toDO());
        return Result.success(id);
    }

    @GetMapping("/page")
    public Result<PageResult<PromptDataResponse>> page(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Integer status) {
        IPage<PromptDataDO> page = promptDataService.pageByStatus(status, current, size);
        return Result.success(PageResult.from(page));
    }
}
```

### 4.2 DTO（禁止使用 Java 17 record）

**Java 8 环境，必须使用 class。**

```java
@Data
public class CreatePromptRequest {

    @NotBlank(message = "提示词名称不能为空")
    @Size(max = 100)
    private String promptName;

    @NotBlank(message = "提示词内容不能为空")
    private String promptContent;

    private Integer promptType;

    private String scene;

    public PromptDataDO toDO() {
        PromptDataDO do = new PromptDataDO();
        do.setPromptName(this.promptName);
        do.setPromptContent(this.promptContent);
        do.setPromptType(this.promptType);
        do.setScene(this.scene);
        return do;
    }
}

@Data
public class PromptDataResponse {

    private Long id;
    private String promptName;
    private String promptContent;
    private Integer promptType;
    private String promptTypeDesc;
    private String scene;
    private LocalDateTime createTime;

    public static PromptDataResponse from(PromptDataDO entity) {
        PromptDataResponse response = new PromptDataResponse();
        response.setId(entity.getId());
        response.setPromptName(entity.getPromptName());
        response.setPromptContent(entity.getPromptContent());
        response.setPromptType(entity.getPromptType());
        response.setPromptTypeDesc(PromptTypeEnum.getDescByCode(entity.getPromptType()));
        response.setScene(entity.getScene());
        response.setCreateTime(entity.getCreateTime());
        return response;
    }
}
```

### 4.3 统一响应

```java
@Data
public class Result<T> {

    private int code;
    private String message;
    private T data;
    private long timestamp;

    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.setCode(0);
        result.setMessage("success");
        result.setData(data);
        result.setTimestamp(System.currentTimeMillis());
        return result;
    }

    public static <T> Result<T> fail(int code, String message) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMessage(message);
        result.setTimestamp(System.currentTimeMillis());
        return result;
    }
}

@Data
public class PageResult<T> {

    private List<T> data;
    private long total;
    private long current;
    private long size;

    public static <T> PageResult<T> from(IPage<T> page) {
        PageResult<T> result = new PageResult<>();
        result.setData(page.getRecords());
        result.setTotal(page.getTotal());
        result.setCurrent(page.getCurrent());
        result.setSize(page.getSize());
        return result;
    }
}
```

---

## 五、异常处理规范

### 5.1 错误码定义

```java
@Getter
@AllArgsConstructor
public enum ErrorCode {

    SYSTEM_ERROR(1000, "系统错误"),
    PARAM_INVALID(1001, "参数无效"),

    // 业务错误码（2xxx）
    DATA_NOT_FOUND(2001, "数据不存在"),
    DATA_DUPLICATE(2002, "数据重复"),
    ORDER_DUPLICATE_SUBMIT(3001, "订单重复提交"),
    RATE_LIMIT_EXCEEDED(4001, "请求过于频繁");

    private final int code;
    private final String message;
}
```

### 5.2 业务异常

```java
@Getter
public class BusinessException extends RuntimeException {

    private final int code;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.code = errorCode.getCode();
    }

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }
}
```

### 5.3 全局异常处理

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusinessException(BusinessException e) {
        log.warn("业务异常: code={}, message={}", e.getCode(), e.getMessage());
        return Result.fail(e.getCode(), e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Void> handleValidationException(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
            .map(error -> error.getField() + ": " + error.getDefaultMessage())
            .collect(Collectors.joining(", "));
        log.warn("参数校验失败: {}", message);
        return Result.fail(ErrorCode.PARAM_INVALID.getCode(), message);
    }

    @ExceptionHandler(Exception.class)
    public Result<Void> handleException(Exception e) {
        log.error("系统异常", e);
        return Result.fail(ErrorCode.SYSTEM_ERROR.getCode(), ErrorCode.SYSTEM_ERROR.getMessage());
    }
}
```

---

## 六、日志规范

```java
@Slf4j
@Service
public class PromptDataService {

    public void createPrompt(CreatePromptRequest request) {
        log.info("创建提示词: promptName={}, scene={}", request.getPromptName(), request.getScene());

        try {
            // 业务逻辑
            log.info("创建提示词成功: id={}", id);
        } catch (BusinessException e) {
            log.warn("创建提示词业务异常: promptName={}, code={}", request.getPromptName(), e.getCode());
            throw e;
        } catch (Exception e) {
            log.error("创建提示词失败: promptName={}", request.getPromptName(), e);
            throw e;
        }
    }
}
```

**日志规范：**

- `INFO` - 正常业务流程节点
- `WARN` - 业务异常（可预见的错误）
- `ERROR` - 系统异常（需要处理的错误）

---

## 七、检查清单

| 检查项            | 说明                              | 状态 |
| ----------------- | --------------------------------- | ---- |
| Java 8            | 禁止 Java 17+ 新特性（record 等） | ⬜   |
| Spring Boot 2.4.4 | 禁止 Spring Boot 3.x              | ⬜   |
| MyBatis-Plus      | 禁止 Spring Data JPA              | ⬜   |
| Redisson          | 禁止 StringRedisTemplate          | ⬜   |
| BaseDO            | 实体必须继承 BaseDO               | ⬜   |
| @EnumValue        | 枚举字段必须加注解                | ⬜   |
| 逻辑删除          | 使用 @TableLogic                  | ⬜   |
| 分页配置          | 配置 PaginationInnerInterceptor   | ⬜   |
| 统一响应          | Result 封装                       | ⬜   |
| 全局异常          | GlobalExceptionHandler            | ⬜   |
| DAL 多数据源      | 按数据源分类 Mapper XML           | ⬜   |

---

## 规范参考

- `skills/backender/java/middleware.md` - 公司内部中间件接入（DAL/DSF/TurboMQ/S3）
- `skills/backender/java/springboot/SKILL.md` - Spring Boot 进阶
- `skills/backender/java/springboot/security.md` - 安全规范
- `skills/backender/java/springboot/tdd.md` - 测试驱动开发
- `skills/backender/java/alerting.md` - 监控告警
- `rules/java/java.md` - Java 版本检测入口
- `rules/java8/coding-style.md` - Java 8 编码规范
- `rules/java8/testing.md` - Java 8 测试规范
- `rules/java8/patterns.md` - Java 8 设计模式
- `rules/java8/security.md` - Java 8 安全规范
