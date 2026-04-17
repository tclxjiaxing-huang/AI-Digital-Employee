# Java 17 后端开发 Skill

> AI 数字员工 - Java 17+ / Spring Boot 3.x 后端服务开发工作流

## 适用范围

- 本 Skill 仅适用于 **Java 17+** 后端项目（Spring Boot 3.x）。
- 在读取本 Skill 前，必须先经过 `rules/java/java.md` 版本检测确认为 Java 17+。
- 配套硬性规则目录：`rules/java17/`。

## 何时使用

当你需要开发或维护 **Java 17+** 后端服务时使用此 Skill：

- 新建 Java 17 / Spring Boot 3 微服务
- 将现有服务升级到 Java 17+
- 在已确认的 Java 17 公司栈内进行开发

## 技术栈基线

| 组件         | 版本   | 说明                                           |
| ------------ | ------ | ---------------------------------------------- |
| Java         | 17     | 主要版本                                       |
| Spring Boot  | 3.2.x  | 新项目默认核心框架                             |
| MyBatis-Plus | 3.5.7  | 新项目默认 ORM；存量模块可沿用现有持久化栈     |
| Druid        | 1.2.16 | 数据库连接池                                   |
| Redisson     | 3.24.3 | 新项目默认 Redis 客户端；存量模块可沿用现状    |
| DAL          | 3.6.6  | 多数据源访问层                                 |
| TurboMQ      | 4.2.5  | 公司内部消息队列                               |
| Jackson      | 2.16.x | JSON 处理                                      |
| Lombok       | 1.18.x | 简化代码                                       |
| MapStruct    | 1.5.x  | 对象映射                                       |

> 除 Java / Spring Boot 主版本约束外，上表中的 ORM、Redis 与中间件组合作为 **新项目默认组合** 或标准化参考。存量模块若已稳定使用 JPA、JdbcTemplate、`StringRedisTemplate` 或项目自研封装，普通功能开发应优先跟随现状。

---

## 一、项目结构

### 标准目录结构

> 以下目录与依赖为 **新项目默认模板**。存量项目若已有稳定结构，普通功能开发应优先跟随现状，不强制整体搬迁。

```text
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
│   ├── request/                  # 请求 DTO — 使用 record
│   └── response/                 # 响应 DTO — 使用 record
├── common/                       # 公共组件
│   ├── Result.java               # 统一响应
│   ├── BaseDO.java               # 基础实体
│   └── ErrorCode.java            # 错误码枚举
├── exception/                    # 异常处理
│   ├── BusinessException.java
│   └── GlobalExceptionHandler.java
└── util/                         # 工具类
```

### Maven 依赖

> 以下依赖块用于新项目初始化或显式标准化场景。存量模块继续沿用已有 starter、JPA、Redis 客户端或公司基础库时，不要求为了一个普通需求整体替换。

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.5</version>
</parent>

<properties>
    <java.version>17</java.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <mybatis-plus-boot-starter.version>3.5.7</mybatis-plus-boot-starter.version>
    <redisson.version>3.24.3</redisson.version>
    <druid.version>1.2.16</druid.version>
    <dal-new.version>3.6.6</dal-new.version>
    <mapstruct.version>1.5.5.Final</mapstruct.version>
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

    <!-- MyBatis-Plus（仅当当前模块采用该持久化方案时引入） -->
    <dependency>
        <groupId>com.baomidou</groupId>
        <artifactId>mybatis-plus-spring-boot3-starter</artifactId>
        <version>${mybatis-plus-boot-starter.version}</version>
    </dependency>

    <!-- Druid 连接池 -->
    <dependency>
        <groupId>com.alibaba</groupId>
        <artifactId>druid-spring-boot3-starter</artifactId>
        <version>${druid.version}</version>
    </dependency>

    <!-- Redisson（仅当当前模块采用该 Redis 客户端时引入） -->
    <dependency>
        <groupId>org.redisson</groupId>
        <artifactId>redisson-spring-boot-starter</artifactId>
        <version>${redisson.version}</version>
    </dependency>

    <!-- MapStruct -->
    <dependency>
        <groupId>org.mapstruct</groupId>
        <artifactId>mapstruct</artifactId>
        <version>${mapstruct.version}</version>
    </dependency>

    <!-- 测试 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

---

## 二、MyBatis-Plus 模块规范

> 本节仅适用于 **当前模块采用 MyBatis / MyBatis-Plus** 的场景，或新建标准化子模块时参考。若存量模块已使用 JPA / Hibernate / JdbcTemplate，应沿用现有映射方式和仓储模型。

### 2.1 实体类定义（DO）

```java
@Data
@TableName("user")
@EqualsAndHashCode(callSuper = true)
public class UserDO extends BaseDO {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;

    private String email;

    @EnumValue
    private UserStatusEnum status;

    @TableLogic
    private Integer deleted;
}
```

### 2.2 Mapper 接口

```java
@Mapper
public interface UserMapper extends BaseMapper<UserDO> {

    @Select("SELECT * FROM user WHERE email = #{email} AND deleted = 0")
    UserDO selectByEmail(@Param("email") String email);
}
```

### 2.3 Service 层（构造器注入）

Java 17 项目推荐使用 **构造器注入**，配合 Lombok `@RequiredArgsConstructor`：

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final RBucket<String> userCacheBucket;

    @Override
    public UserResponse getById(Long id) {
        var user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND);
        }
        return UserResponse.from(user);
    }

    @Override
    public Long create(CreateUserRequest request) {
        // 唯一性校验
        if (userMapper.selectByEmail(request.email()) != null) {
            throw new BusinessException(ErrorCode.DATA_DUPLICATE);
        }
        var entity = request.toEntity();
        userMapper.insert(entity);
        log.info("创建用户成功: id={}, username={}", entity.getId(), entity.getUsername());
        return entity.getId();
    }

    @Override
    public PageResult<UserResponse> page(int current, int size, UserStatusEnum status) {
        var page = new Page<UserDO>(current, size);
        var wrapper = new LambdaQueryWrapper<UserDO>()
                .eq(status != null, UserDO::getStatus, status)
                .orderByDesc(UserDO::getCreateTime);
        var result = userMapper.selectPage(page, wrapper);
        return PageResult.from(result, UserResponse::from);
    }
}
```

### 2.4 分页配置

```java
@Configuration
public class MyBatisPlusConfig {

    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        var interceptor = new MybatisPlusInterceptor();
        interceptor.addInnerInterceptor(new PaginationInnerInterceptor(DbType.MYSQL));
        return interceptor;
    }
}
```

---

## 三、Redisson 使用规范

与 Java 8 工作流一致，详见共享文件 `skills/backender/java/middleware/redis.md`。

核心要点：

- 使用 `RBucket` 缓存、`RLock` 分布式锁、`RRateLimiter` 限流
- 存量模块优先沿用现有 Redis 客户端；新模块可收敛到 `RedissonClient`
- 配置见 `skills/backender/java/middleware/redis.md`

---

## 四、API 开发规范

### 4.1 控制器

```java
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Validated
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public Result<UserResponse> getById(@PathVariable Long id) {
        return Result.success(userService.getById(id));
    }

    @PostMapping
    public Result<Long> create(@Valid @RequestBody CreateUserRequest request) {
        return Result.success(userService.create(request));
    }

    @GetMapping("/page")
    public Result<PageResult<UserResponse>> page(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) UserStatusEnum status) {
        return Result.success(userService.page(current, size, status));
    }

    @PatchMapping("/{id}/disable")
    public Result<Void> disable(@PathVariable Long id) {
        userService.disable(id);
        return Result.success(null);
    }
}
```

### 4.2 DTO（使用 Java 17 record）

**Java 17 环境，DTO 优先使用 record。**

```java
// 请求 DTO
public record CreateUserRequest(
        @NotBlank(message = "用户名不能为空")
        @Size(max = 50)
        String username,

        @NotBlank(message = "邮箱不能为空")
        @Email
        String email,

        UserStatusEnum status
) {
    public UserDO toEntity() {
        var entity = new UserDO();
        entity.setUsername(this.username);
        entity.setEmail(this.email);
        entity.setStatus(this.status != null ? this.status : UserStatusEnum.ACTIVE);
        return entity;
    }
}

// 响应 DTO
public record UserResponse(
        Long id,
        String username,
        String email,
        UserStatusEnum status,
        LocalDateTime createTime
) {
    public static UserResponse from(UserDO entity) {
        return new UserResponse(
                entity.getId(),
                entity.getUsername(),
                entity.getEmail(),
                entity.getStatus(),
                entity.getCreateTime()
        );
    }
}

// 分页响应
public record PageResult<T>(
        List<T> data,
        long total,
        long current,
        long size
) {
    public static <T, E> PageResult<T> from(IPage<E> page, Function<E, T> mapper) {
        return new PageResult<>(
                page.getRecords().stream().map(mapper).toList(),
                page.getTotal(),
                page.getCurrent(),
                page.getSize()
        );
    }
}
```

### 4.3 统一响应

```java
public record Result<T>(int code, String message, T data, long timestamp) {

    public static <T> Result<T> success(T data) {
        return new Result<>(0, "success", data, System.currentTimeMillis());
    }

    public static <T> Result<T> fail(int code, String message) {
        return new Result<>(code, message, null, System.currentTimeMillis());
    }

    public static <T> Result<T> fail(ErrorCode errorCode) {
        return new Result<>(errorCode.getCode(), errorCode.getMessage(), null, System.currentTimeMillis());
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
    DB_ERROR(1002, "数据库错误"),

    USER_NOT_FOUND(2001, "用户不存在"),
    DATA_DUPLICATE(2002, "数据重复"),
    UNAUTHORIZED(2005, "未授权"),
    FORBIDDEN(2006, "权限不足"),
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
        var message = e.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining(", "));
        log.warn("参数校验失败: {}", message);
        return Result.fail(ErrorCode.PARAM_INVALID.getCode(), message);
    }

    @ExceptionHandler(Exception.class)
    public Result<Void> handleException(Exception e) {
        log.error("系统异常", e);
        return Result.fail(ErrorCode.SYSTEM_ERROR);
    }
}
```

---

## 六、日志规范

使用 `@Slf4j` + 结构化日志：

```java
@Slf4j
@Service
public class UserServiceImpl implements UserService {

    public Long create(CreateUserRequest request) {
        log.info("创建用户: username={}, email={}", request.username(), request.email());

        try {
            // 业务逻辑
            log.info("创建用户成功: id={}", id);
            return id;
        } catch (BusinessException e) {
            log.warn("创建用户业务异常: username={}, code={}", request.username(), e.getCode());
            throw e;
        } catch (Exception e) {
            log.error("创建用户失败: username={}", request.username(), e);
            throw e;
        }
    }
}
```

**日志级别：**

- `INFO` — 正常业务流程节点
- `WARN` — 业务异常（可预见的错误）
- `ERROR` — 系统异常（需要处理的错误）

---

## 七、Java 17 特性使用指引

### record

- DTO（request/response）优先使用 record
- 实体类（DO）仍使用 class + Lombok（需要可变状态和 MyBatis-Plus 注解）

### var 局部变量

```java
// 推荐在类型明显时使用 var
var user = userMapper.selectById(id);
var wrapper = new LambdaQueryWrapper<UserDO>();
var result = userMapper.selectPage(page, wrapper);
```

### Pattern Matching

```java
// instanceof 模式匹配
if (obj instanceof String s) {
    return s.length();
}

// switch 模式匹配
return switch (status) {
    case ACTIVE -> "活跃";
    case DISABLED -> "已禁用";
    case DELETED -> "已删除";
};
```

### Text Blocks

```java
String sql = """
        SELECT id, username, email
        FROM user
        WHERE status = #{status}
        AND deleted = 0
        ORDER BY create_time DESC
        """;
```

### Sealed Classes

```java
public sealed interface ApiResult<T> permits Success, Failure {
    // ...
}
public record Success<T>(T data) implements ApiResult<T> {}
public record Failure<T>(ErrorCode code, String message) implements ApiResult<T> {}
```

---

## 八、检查清单

| 检查项            | 说明                                               | 状态 |
| ----------------- | -------------------------------------------------- | ---- |
| Java 17           | 使用 record、var、pattern matching 等新特性        | ⬜   |
| Spring Boot 3.2.x | 使用 Spring Boot 3 starter，注意 Jakarta EE 迁移   | ⬜   |
| MyBatis-Plus      | 仅在当前模块采用 MyBatis-Plus 时检查               | ⬜   |
| Redisson          | 沿用模块现有 Redis 方案；新模块可收敛到 Redisson   | ⬜   |
| 构造器注入        | 推荐 `@RequiredArgsConstructor`，避免 `@Autowired` | ⬜   |
| DTO 使用 record   | request/response 优先 record，DO 仍用 class        | ⬜   |
| BaseDO            | 仅 MyBatis-Plus 实体检查                           | ⬜   |
| 统一响应          | Result record 封装                                 | ⬜   |
| 全局异常          | GlobalExceptionHandler                             | ⬜   |
| var 使用          | 类型明显处使用 var 简化                            | ⬜   |

---

## 规范参考

- `skills/backender/java/project-structure.md` — 项目结构（共享）
- `skills/backender/java/database.md` — Java 关系型数据库设计（共享）
- `skills/backender/java/middleware.md` — 公司内部中间件接入（共享）
- `skills/backender/java/middleware/*.md` — 各中间件详细接入
- `skills/backender/java/springboot/SKILL.md` — Spring Boot 进阶（共享）
- `skills/backender/java/springboot/security.md` — 安全规范（共享）
- `skills/backender/java/springboot/tdd.md` — 测试驱动开发（共享）
- `skills/backender/java/alerting.md` — 监控告警（共享）
- `skills/backender/java/java17/coding-standards.md` — Java 17 编码规范补充
- `rules/java/java.md` — Java 版本检测入口
- `rules/java17/coding-style.md` — Java 17 编码规范（硬性规则）
- `rules/java17/testing.md` — Java 17 测试规范
- `rules/java17/patterns.md` — Java 17 设计模式
- `rules/java17/security.md` — Java 17 安全规范
