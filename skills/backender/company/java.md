# 公司 Java 17 后端补充规范

仅适用于已经通过 `rules/java/java.md` 判定为 Java 17+ 的项目。

本文件是 Java 17 LTS 技术栈的补充性后端开发标准，不作为 Java 项目的统一默认入口。

## 一、技术选型

### 核心框架

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| Spring Boot | 3.2.x | 核心框架 |
| MyBatis-Plus | 3.5.7 | ORM 框架 |
| MySQL Driver | 8.0.x | MySQL 连接 |
| Druid | 1.2.16 | 数据库连接池 |
| Redisson | 3.24.3 | Redis 客户端 |
| DAL | 3.6.6 | 多数据源访问层 |
| TurboMQ | 4.2.5 | 消息队列 |
| Elasticsearch Client | 与集群主版本对齐 | 搜索链路按项目实际版本选型 |

### 工具库

| 库 | 版本 | 说明 |
| --- | --- | --- |
| Lombok | 1.18.x | 简化代码 |
| Jackson | 2.16.x | JSON 处理 |
| MapStruct | 1.5.x | 对象映射 |
| Hutool | 5.8.x | 中文工具集 |

## 二、项目结构

```text
src/
├── main/java/com/company/project/
│   ├── Application.java
│   ├── config/
│   ├── controller/
│   ├── service/impl/
│   ├── repository/
│   ├── domain/entity/
│   ├── dto/request/
│   ├── dto/response/
│   ├── mapper/
│   ├── exception/
│   │   ├── BusinessException.java
│   │   ├── ErrorCode.java
│   │   └── GlobalExceptionHandler.java
│   └── util/
└── resources/
    ├── application.yml
    └── db/migration/
```

## 三、Java 17 新特性

### Records（不可变数据类）

```java
// DTO
public record UserDTO(Long id, String username, String email) {}

// 带验证的 Record
public record CreateUserRequest(
    @NotBlank(message = "用户名不能为空") String username,
    @NotBlank(message = "密码不能为空") @Size(min = 6) String password,
    @Email(message = "邮箱格式不正确") String email
) {}

// 响应封装
public record Result<T>(int code, String message, T data, long timestamp) {
    public static <T> Result<T> ok(T data) {
        return new Result<>(0, "success", data, System.currentTimeMillis());
    }
    public static <T> Result<T> fail(int code, String message) {
        return new Result<>(code, message, null, System.currentTimeMillis());
    }
}
```

### Pattern Matching（模式匹配）

```java
// instanceof 模式匹配
public String describe(Object obj) {
    if (obj instanceof String s) {
        return "字符串，长度=" + s.length();
    } else if (obj instanceof Integer i) {
        return "整数，值=" + i;
    }
    return "未知类型";
}

// switch 表达式
public String getStatusText(OrderStatus status) {
    return switch (status) {
        case PENDING -> "待处理";
        case PROCESSING -> "处理中";
        case COMPLETED -> "已完成";
        case CANCELLED -> "已取消";
    };
}
```

### Text Blocks

```java
String sql = """
    SELECT u.*, o.*
    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id
    WHERE u.status = 'ACTIVE'
    """;
```

## 四、编码规范

### MyBatis-Plus 实体类

```java
@Data
public abstract class BaseDO implements Serializable {
    @TableId(type = IdType.INPUT)
    private String code;

    @TableLogic
    @TableField("is_valid")
    private Integer isValid;

    @TableField(value = "create_time", fill = FieldStrategy.NEVER)
    private LocalDateTime createTime;

    @TableField("update_time")
    private LocalDateTime updateTime;
}

@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "user", autoResultMap = true)
public class UserDO extends BaseDO {
    @TableField("username")
    private String username;

    @TableField("status")
    private UserStatusEnum status;
}
```

### 服务实现（构造函数注入）

```java
@Service
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserDTO findById(Long id) {
        return userRepository.findById(id)
            .map(UserDTO::from)
            .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    @Transactional
    public UserDTO create(CreateUserRequest request) {
        // 业务逻辑
    }
}
```

## 五、日志规范

```java
@Slf4j
@Service
public class UserService {
    public void createUser(CreateUserRequest request) {
        log.info("创建用户: username={}", request.username());
        try {
            // 业务逻辑
            log.info("用户创建成功: id={}", user.getId());
        } catch (Exception e) {
            log.error("创建用户失败: username={}", request.username(), e);
            throw e;
        }
    }
}
```

## 六、异常处理

```java
public enum ErrorCode {
    SYSTEM_ERROR(1000, "系统错误"),
    PARAM_INVALID(1001, "参数无效"),
    USER_NOT_FOUND(2001, "用户不存在"),
    USER_ALREADY_EXISTS(2002, "用户已存在");
}

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusinessException(BusinessException e) {
        return Result.fail(e.getCode(), e.getMessage());
    }
}
```

## 七、Redis 使用

> 必须使用 Redisson。

```java
@Bean
public RedissonClient redissonClient() {
    Config config = new Config();
    config.useSingleServer()
        .setAddress("redis://127.0.0.1:6379")
        .setConnectionPoolSize(64);
    return Redisson.create(config);
}
```

## 八、补充加载

- 持久化 / MySQL：`skills/backender/java/middleware/mysql.md`
- DAL：`skills/backender/java/middleware/dal.md`
- Redis：`skills/backender/java/middleware/redis.md`
- TurboMQ：`skills/backender/java/middleware/turbomq.md`
- Elasticsearch：`skills/backender/java/middleware/elasticsearch.md`
- 监控告警：`skills/backender/java/alerting.md`
- 编码与注释：`skills/backender/java/coding-standards.md`
