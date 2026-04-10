# Java 后端开发 Skill

> AI 数字员工 - Java 后端服务开发工作流

## 何时使用

当你需要开发 Java 后端服务时使用此 Skill：
- 创建新的 Java 微服务
- 维护现有的 Java 系统
- 遵循企业 Java 规范进行开发

## 技术栈

- **Java 17** (主要) / Java 8 (兼容)
- **Spring Boot 3.x** / Spring Boot 1.5.x
- **Spring Data JPA** / MyBatis
- **PostgreSQL** / MySQL
- **Redis** - 缓存和会话
- **RabbitMQ** / Kafka - 消息队列

## 开发工作流

### 1. 项目结构

```
src/main/java/com/company/project/
├── Application.java
├── config/          # 配置类
├── controller/      # 控制器层
├── service/         # 服务层
│   └── impl/       # 服务实现
├── repository/      # 数据访问层
├── entity/         # 实体类
├── dto/            # 数据传输对象
│   ├── request/    # 请求 DTO
│   └── response/   # 响应 DTO
├── mapper/         # MapStruct 映射
├── common/         # 公共组件
│   ├── Result.java
│   ├── BaseEntity.java
│   └── ErrorCode.java
├── exception/      # 异常处理
└── util/          # 工具类
```

### 2. 编码规范

#### 2.1 实体类

```java
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String username;

    @Column(length = 100)
    private String email;

    @Enumerated(EnumType.STRING)
    private UserStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Version
    private Integer version;  // 乐观锁
}
```

#### 2.2 DTO 使用 Record

```java
// Java 17 使用 record
public record CreateUserRequest(
    @NotBlank(message = "用户名不能为空")
    @Size(min = 3, max = 20)
    String username,

    @NotBlank
    @Email
    String email,

    @NotBlank
    @Size(min = 6, max = 128)
    String password
) {}

// 响应 DTO
public record UserResponse(
    Long id,
    String username,
    String email,
    UserStatus status,
    LocalDateTime createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getStatus(),
            user.getCreatedAt()
        );
    }
}
```

#### 2.3 服务层

```java
@Service
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserResponse findById(Long id) {
        return userRepository.findById(id)
            .map(UserResponse::from)
            .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    @Transactional
    public UserResponse create(CreateUserRequest request) {
        // 业务逻辑
    }
}
```

### 3. API 开发

#### 3.1 控制器

```java
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public Result<UserResponse> getUser(@PathVariable Long id) {
        return Result.success(userService.findById(id));
    }

    @PostMapping
    public Result<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        return Result.success(userService.create(request));
    }

    @GetMapping
    public Result<PageResult<UserResponse>> listUsers(PageRequest pageRequest) {
        return Result.success(userService.listUsers(pageRequest));
    }
}
```

#### 3.2 统一响应

```java
public record Result<T>(
    int code,
    String message,
    T data,
    long timestamp
) {
    public static <T> Result<T> success(T data) {
        return new Result<>(0, "success", data, System.currentTimeMillis());
    }

    public static <T> Result<T> fail(int code, String message) {
        return new Result<>(code, message, null, System.currentTimeMillis());
    }
}

public record PageResult<T>(
    List<T> data,
    int page,
    int size,
    long total
) {}
```

### 4. 异常处理

```java
// 错误码定义
public enum ErrorCode {
    SYSTEM_ERROR(1000, "系统错误"),
    USER_NOT_FOUND(2001, "用户不存在"),
    USER_ALREADY_EXISTS(2002, "用户已存在");

    private final int code;
    private final String message;
}

// 业务异常
public class BusinessException extends RuntimeException {
    private final ErrorCode errorCode;

    public BusinessException(ErrorCode errorCode) {
        this.errorCode = errorCode;
    }
}

// 全局处理
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public Result<Void> handle(BusinessException e) {
        return Result.fail(e.getErrorCode().getCode(), e.getMessage());
    }
}
```

### 5. Redis 使用

```java
@Service
@RequiredArgsConstructor
public class UserCacheService {

    private final StringRedisTemplate redisTemplate;
    private static final Duration CACHE_TTL = Duration.ofHours(1);

    public void cacheUser(Long userId, UserResponse user) {
        String key = "user:cache:" + userId;
        redisTemplate.opsForValue().set(key, Json.encode(user), CACHE_TTL);
    }

    public Optional<UserResponse> getCachedUser(Long userId) {
        String key = "user:cache:" + userId;
        String json = redisTemplate.opsForValue().get(key);
        return Optional.ofNullable(json).map(j -> Json.decode(j, UserResponse.class));
    }
}
```

### 6. 日志规范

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

### 7. 测试

```java
@SpringBootTest
class UserServiceTest {

    @Autowired
    private UserService userService;

    @Test
    void shouldCreateUserSuccessfully() {
        // given
        CreateUserRequest request = new CreateUserRequest("test", "test@example.com", "password");

        // when
        UserResponse result = userService.create(request);

        // then
        assertThat(result.id()).isNotNull();
        assertThat(result.username()).isEqualTo("test");
    }
}
```

## 规范参考

- `rules/java/coding-style.md` - Java 编码规范
- `rules/java/testing.md` - 测试规范
- `rules/java/patterns.md` - 设计模式
- `rules/java/security.md` - 安全规范
