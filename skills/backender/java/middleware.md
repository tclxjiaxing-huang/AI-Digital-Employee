# 公司内部 Java 中间件接入规范

基于现有仓库规范沉淀的公司 Java 中间件接入总览，涵盖内部组件与数据源的配置使用。本文件主要服务于 **采用公司 Java 中间件栈的新项目或新模块**；存量模块若已有稳定基础设施封装，普通功能开发应优先沿用现状。

## 何时使用

- 新增 Java 后端项目需要接入公司内部中间件
- 配置多数据源（DAL）
- 使用公司内部组件（DSF、MQ、Redis 等）

## 二级 Skill 加载方式

具体接入时，按影响面继续加载以下二级 Skill：

- MySQL / MyBatis / MyBatis-Plus：`skills/backender/java/middleware/mysql.md`
- DAL 多数据源：`skills/backender/java/middleware/dal.md`
- Redis / Redisson：`skills/backender/java/middleware/redis.md`
- TurboMQ：`skills/backender/java/middleware/turbomq.md`
- Elasticsearch：`skills/backender/java/middleware/elasticsearch.md`

- 如果需求只涉及某一个中间件，优先直接读对应子 Skill。
- 如果需求横跨多个中间件或需要参考 wow 的整体目录组织，再读本文件。

---

## 一、依赖配置（pom.xml）

### Parent 和版本管理

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>2.4.4</version>
</parent>

<properties>
    <pb-common.version>1.32.1-RELEASE</pb-common.version>
    <dal-new.version>3.6.6</dal-new.version>
    <mysql.version>8.0.33</mysql.version>
    <redisson.version>3.24.3</redisson.version>
    <druid.version>1.2.16</druid.version>
    <mybatis-plus-boot-starter.version>3.5.7</mybatis-plus-boot-starter.version>
    <dsf.version>2.5.11</dsf.version>
    <turbomq-client.version>4.2.5</turbomq-client.version>
    <s3.version>1.12.322</s3.version>
</properties>
```

### 核心依赖

```xml
<!-- 公司内部通用组件 -->
<dependency>
    <groupId>com.ly.pb</groupId>
    <artifactId>pb-common</artifactId>
    <version>${pb-common.version}</version>
</dependency>

<!-- 公司内部 DAL（数据库访问层） -->
<dependency>
    <groupId>com.ly.dal</groupId>
    <artifactId>dal-new</artifactId>
    <version>${dal-new.version}</version>
</dependency>

<!-- 公司内部 DSF（服务框架） -->
<dependency>
    <groupId>com.ly.dsf</groupId>
    <artifactId>dsf-client</artifactId>
    <version>${dsf.version}</version>
</dependency>

<!-- MyBatis-Plus ORM（新模块默认组合；存量模块可沿用现有持久化栈） -->
<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-boot-starter</artifactId>
    <version>${mybatis-plus-boot-starter.version}</version>
</dependency>

<!-- MySQL Driver -->
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
    <version>${mysql.version}</version>
</dependency>

<!-- Druid 连接池 -->
<dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>druid-spring-boot-starter</artifactId>
    <version>${druid.version}</version>
</dependency>

<!-- Redisson Redis 客户端（新模块默认组合；存量模块可沿用现有 Redis 客户端） -->
<dependency>
    <groupId>org.redisson</groupId>
    <artifactId>redisson-spring-boot-starter</artifactId>
    <version>${redisson.version}</version>
</dependency>

<!-- 公司内部 TurboMQ 消息队列 -->
<dependency>
    <groupId>com.ly.turbomq</groupId>
    <artifactId>turbomq-client</artifactId>
    <version>${turbomq-client.version}</version>
</dependency>

<!-- AWS S3 文件存储 -->
<dependency>
    <groupId>com.amazonaws</groupId>
    <artifactId>aws-java-sdk-s3</artifactId>
    <version>${s3.version}</version>
</dependency>

<!-- Elasticsearch 客户端按集群主版本选型，详见 elasticsearch 二级 Skill -->
```

### 工具依赖

```xml
<!-- JSON 处理 -->
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
</dependency>
<dependency>
    <groupId>com.alibaba.fastjson2</groupId>
    <artifactId>fastjson2</artifactId>
</dependency>

<!-- 工具库 -->
<dependency>
    <groupId>cn.hutool</groupId>
    <artifactId>hutool-all</artifactId>
</dependency>
<dependency>
    <groupId>com.google.guava</groupId>
    <artifactId>guava</artifactId>
</dependency>

<!-- Excel 处理 -->
<dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>easyexcel</artifactId>
</dependency>
```

### Maven 仓库配置

```xml
<repositories>
    <repository>
        <id>nexus</id>
        <name>ly's repository</name>
        <url>https://nexus.17usoft.com/repository/mvn-all/</url>
    </repository>
</repositories>
```

---

## 二、多数据源配置（DAL）

### 配置文件（application.properties）

```properties
# DAL 主数据源名称
app.dal.primary=MyServiceDb

# 主库配置
app.dal.datasource.MyServiceDb.dbName=MyServiceDb

# OceanBase 备库配置（只读）
app.dal.datasource.MyServiceDb_ob.dbName=MyServiceDb_ob

# TiDB 配置（如有）
app.dal.datasource.MyServiceDb_tidb.dbName=MyServiceDb_tidb
```

### 数据源分类（wow 风格示例）

| 数据源 | 用途 | 映射表 |
| --- | --- | --- |
| `TECSCLittleWow` | 主业务库 | PromptData, Script, ReportData 等 |
| `TECSCLittleWow_ob` | OceanBase 只读库 | 大数据量查询 |
| `TCWLWorkorderPub_tidb` | TiDB | 工单公共数据 |

### Mapper XML 目录结构

```text
src/main/resources/
├── mapper/
│   ├── main/                    # 主库 Mapper
│   │   ├── UserMapper.xml
│   │   └── OrderMapper.xml
│   ├── mainOceanBase/           # OceanBase Mapper
│   │   ├── AgentExecutionLogOBMapper.xml
│   │   └── RagDocumentOBMapper.xml
│   └── workOrderTidb/            # TiDB Mapper
│       └── WorkOrderCommonMapper.xml
```

---

## 三、Redis 配置（Redisson）

### Redis 配置文件

```properties
# Redisson 应用名称
app.redisson.name=${spring.application.name}
```

### Redis 配置类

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

### 使用方式

```java
@Service
public class UserCacheService {
    
    @Resource
    private RedissonClient redissonClient;
    
    public void cacheUser(String userId, Object userData) {
        String key = "user:cache:" + userId;
        RBucket<Object> bucket = redissonClient.getBucket(key);
        bucket.set(userData, Duration.ofHours(1));
    }
    
    public Object getCachedUser(String userId) {
        String key = "user:cache:" + userId;
        RBucket<Object> bucket = redissonClient.getBucket(key);
        return bucket.get();
    }
}
```

---

## 四、消息队列配置（TurboMQ）

### TurboMQ 配置文件

```properties
# MQ 服务器地址
mq.server=mqnameserver.17usoft.com:9876;mqnameserverbak.17usoft.com:9876

# MQ 消费组
mq.group=ai_service_xxx_group
```

### 消费者基类

```java
public abstract class BaseMqConsumer implements MQConsumer {
    
    @Resource
    private ConsumerBean consumerBean;
    
    @PostConstruct
    public void init() {
        consumerBean.initConsumer(getTopic(), getGroup(), this);
    }
    
    @Override
    public ConsumeStatus consume(Message message, ConsumeContext context) {
        try {
            return processMessage(message);
        } catch (Exception e) {
            log.error("消费消息异常", e);
            return ConsumeStatus.RECONSUME_LATER;
        }
    }
    
    protected abstract ConsumeStatus processMessage(Message message);
    protected abstract String getTopic();
    protected abstract String getGroup();
}
```

### 消费者示例

```java
@Component
public class WorkOrderMessageConsumer extends BaseMqConsumer {
    
    @Override
    protected String getTopic() {
        return "ai_service_workorder_topic";
    }
    
    @Override
    protected String getGroup() {
        return "ai_service_xxx_group";
    }
    
    @Override
    protected ConsumeStatus processMessage(Message message) {
        String body = new String(message.getBody());
        // 处理消息
        return ConsumeStatus.SUCCESS;
    }
}
```

---

## 五、DSF 服务框架配置

### 配置文件（dsf_application.properties）

```properties
# DSF 服务名称
dsf.service.config.name=tcwlservice.kf.wow.api

# DSF 注册中心地址
dsf.service.config.registryhost=dsf2.17usoft.com

# 环境
dsf.service.config.env=product
```

### DSF 服务调用示例

```java
@Service
public class DsfServiceClient {
    
    @Resource
    private DsfClient dsfClient;
    
    public Object callRemoteService(String method, Map<String, Object> params) {
        try {
            return dsfClient.invoke(method, params);
        } catch (Exception e) {
            log.error("DSF调用异常", e);
            return null;
        }
    }
}
```

---

## 六、S3 文件存储配置

### S3 配置类

```java
@Configuration
public class S3Config {
    
    @Value("${aws.access-key}")
    private String accessKey;
    
    @Value("${aws.secret-key}")
    private String secretKey;
    
    @Value("${aws.region}")
    private String region;
    
    @Value("${aws.bucket}")
    private String bucket;
    
    @Bean
    public AmazonS3 amazonS3() {
        return AmazonS3ClientBuilder.standard()
            .withCredentials(new BasicAWSCredentials(accessKey, secretKey))
            .withRegion(region)
            .build();
    }
}
```

### 使用示例

```java
@Service
public class FileStorageService {
    
    @Resource
    private AmazonS3 amazonS3;
    
    @Value("${aws.bucket}")
    private String bucket;
    
    public String uploadFile(InputStream input, String fileName) {
        ObjectMetadata metadata = new ObjectMetadata();
        metadata.setContentType("application/octet-stream");
        
        amazonS3.putObject(bucket, fileName, input, metadata);
        return amazonS3.getUrl(bucket, fileName).toString();
    }
    
    public InputStream downloadFile(String fileName) {
        S3Object object = amazonS3.getObject(bucket, fileName);
        return object.getObjectContent();
    }
}
```

---

## 七、统一配置中心

### 配置中心获取

```java
public class ConfigCenterUtil {
    
    public static String get(String key) {
        try {
            return ConfigCenterClient.get(key);
        } catch (Throwable e) {
            log.error("获取统一配置异常，key：" + key, e);
            return null;
        }
    }
    
    public static <T> T get(String key, Class<T> type) {
        try {
            String s = ConfigCenterClient.get(key);
            if (StringUtils.isNotBlank(s)) {
                return JSON.parseObject(s, type);
            }
        } catch (Throwable e) {
            log.error("获取统一配置异常，key：" + key, e);
        }
        return null;
    }
}
```

---

## 八、环境配置

### 多环境配置

```properties
# application.properties
spring.application.name=my-service
spring.profiles.active=${DAOKEENVTYPE:test}

# application-test.properties
deployEnv=test

# application-product.properties
deployEnv=product
mq.server=mqnameserver.17usoft.com:9876;mqnameserverbak.17usoft.com:9876
```

---

## 九、检查清单

| 检查项 | 说明 | 状态 |
| --- | --- | --- |
| DAL 多数据源 | 配置主库/备库/只读库 | ⬜ |
| Redisson | 新模块可使用 RedissonClient；存量模块沿用现有 Redis 客户端 | ⬜ |
| MyBatis-Plus | Mapper XML 按数据源分类放置 | ⬜ |
| TurboMQ | 消费组配置正确 | ⬜ |
| DSF | 服务注册和调用配置 | ⬜ |
| S3 | 文件上传下载 | ⬜ |
| 统一配置中心 | 敏感配置从配置中心获取 | ⬜ |

## 十、相关二级 Skill

- `skills/backender/java/middleware/mysql.md`
- `skills/backender/java/middleware/dal.md`
- `skills/backender/java/middleware/redis.md`
- `skills/backender/java/middleware/turbomq.md`
- `skills/backender/java/middleware/elasticsearch.md`
