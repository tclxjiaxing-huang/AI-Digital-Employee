# Java 17 编码风格

> 本文件继承 [../common/coding-style.md](../common/coding-style.md)，包含 **Java 17** 技术栈特定内容。

## 技术栈约束

| 组件 | 版本 | 说明 |
|------|------|------|
| Java | 17 | 主要版本 |
| Spring Boot | 3.2.x | 新项目默认核心框架 |
| MyBatis-Plus | 3.5.7 | 新项目默认 ORM；存量模块可沿用现有持久化栈 |
| MySQL Driver | 8.0.x | MySQL 连接 |
| Druid | 1.2.16 | 常见连接池；以项目现状为准 |
| Redisson | 3.24.3 | 新项目默认 Redis 客户端；存量模块可沿用现有客户端 |
| DAL | 3.6.6 | 多数据源访问层 |
| TurboMQ | 4.2.5 | 消息队列 |
| Elasticsearch Client | 与集群主版本对齐 | 搜索链路按项目实际版本选型 |
| Jackson | 2.16.x | JSON 处理 |
| Lombok | 1.18.x | 简化代码 |
| MapStruct | 1.5.x | 对象映射 |
| Hutool | 5.8.x | 中文工具集 |

**禁止事项：**
- 禁止使用 preview features
- 禁止使用 `internal` 模块
- 禁止使用 Java 8 的旧式写法（建议升级）

## 适用策略

- **新项目默认**：可优先采用本文件中的 Spring Boot 3.x、MyBatis-Plus、Redisson、Java 17 特性组合。
- **存量维护**：若模块已使用 JPA、JdbcTemplate、`StringRedisTemplate`、旧 starter 或项目自研基础库，普通功能开发默认跟随现状，不强制整模块迁移。
- **升级迁移**：切换 ORM、Redis 客户端、Boot 版本或 Jakarta 体系时，必须作为显式迁移任务处理。

## 格式化

- **google-java-format** 或 **Checkstyle** 用于强制执行
- 每个文件一个公开顶级类型
- 缩进：4 个空格

## 不可变性（Java 17 方式）

### 优先使用 record

```java
// 推荐 — Java 17 record
public record OrderSummary(Long id, String customerName, BigDecimal total) {

    // record 自动生成：
    // - private final 字段
    // - 全参构造函数
    // - getter 方法 (id(), customerName(), total())
    // - equals()/hashCode()
    // - toString()
}

// record 的优势：天然不可变、无 setter、简洁
public record CreateOrderRequest(String customerName, List<Long> itemIds) {}

// record 可添加自定义方法
public record UserId(Long value) {
    public UserId {
        if (value == null || value <= 0) {
            throw new IllegalArgumentException("Invalid user ID");
        }
    }
}
```

### 复杂场景仍使用 class

```java
// 当需要可变状态时使用 class
public class Order {
    private Long id;
    private OrderStatus status;

    public void updateStatus(OrderStatus newStatus) {
        this.status = newStatus;
    }
}
```

## 命名

遵循标准 Java 约定：

- 类、接口、枚举：`PascalCase`（如 `UserService`, `OrderStatusEnum`）
- 方法、字段、参数、局部变量：`camelCase`
- `static final` 常量：`UPPER_SNAKE_CASE`
- 包名：`全小写`（如 `com.company.project`）
- record：`PascalCase`（如 `OrderSummary`）

## Optional 使用

- 对可能没有结果的 finder 方法返回 `Optional<T>`
- 使用 `map()`、`flatMap()`、`orElseThrow()` — 永远不要在没有 `isPresent()` 的情况下调用 `get()`
- 永远不要将 `Optional` 用作字段类型或方法参数

```java
// 好
public Optional<User> findById(Long id) {
    return Optional.ofNullable(userRepository.selectById(id));
}

// 好
return userRepository.findById(id)
    .map(UserResponse::from)
    .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
```

## 错误处理

- 优先对领域错误使用非受检异常
- 创建扩展 `RuntimeException` 的领域特定异常
- 避免使用宽泛的 `catch (Exception e)`，除非在顶层处理器中
- 在异常消息中包含上下文

```java
// 好 — 自定义业务异常
public class BusinessException extends RuntimeException {
    private final int code;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.code = errorCode.getCode();
    }
}

// 好 — 错误码枚举
public enum ErrorCode {
    USER_NOT_FOUND(2001, "用户不存在"),
    SYSTEM_ERROR(1000, "系统错误");

    private final int code;
    private final String message;

    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
```

## Streams

- 使用 streams 进行转换；保持管道简短（最多 3-4 个操作）
- 可读时优先使用方法引用：`.map(Order::getTotal)`
- 避免在 stream 操作中产生副作用
- 对于复杂逻辑，优先使用循环而非复杂的 stream 管道

## Java 17 新特性

### Pattern Matching for switch

```java
// 更简洁的模式匹配
public String format(Object obj) {
    return switch (obj) {
        case Integer i -> String.format("int %d", i);
        case String s -> String.format("String %s", s);
        case null, default -> "unknown";
    };
}
```

### Sealed Classes

```java
// 密封类限制继承层次
public sealed class Shape permits Circle, Rectangle, Square {
    // ...
}

public final class Circle extends Shape { /* ... */ }
public sealed class Rectangle extends Shape { /* ... */ }
public non-sealed class Square extends Shape { /* ... */ }
```

### Text Blocks

```java
// 文本块
String json = """
        {
            "name": "%s",
            "age": %d
        }
        """.formatted(name, age);
```

### instanceof Pattern Matching

```java
// 旧写法
if (obj instanceof String) {
    String s = (String) obj;
    return s.length();
}

// 新写法
if (obj instanceof String s) {
    return s.length();
}
```

## MyBatis-Plus 规范

**新项目默认使用 MyBatis-Plus；存量模块若已使用 JPA / JDBC / 现有持久化方案，普通功能开发应跟随现状，迁移需单独立项。以下代码片段仅适用于当前模块采用 MyBatis / MyBatis-Plus 的情况：**

```java
// MyBatis-Plus 示例：实体可继承 BaseDO
@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "user", autoResultMap = true)
public class UserDO extends BaseDO {
    @TableField("username")
    private String username;
}

// MyBatis-Plus 示例：Mapper 可继承 BaseMapper
public interface UserMapper extends BaseMapper<UserDO> {
}

// MyBatis-Plus 枚举字段可使用 @EnumValue
@EnumValue
private Integer status;
```

## 新项目避免的写法

| 禁止 | 替代方案 |
|------|----------|
| `StringRedisTemplate` | `RedissonClient` |
| `@Entity` / JPA 注解 | `@TableName` / MyBatis-Plus |
| `Optional` 作为字段 | 显式类型 + null 检查 |
| preview features | 正式特性 |
| `internal` 模块 | 公开 API |

## 日志规范

使用 `@Slf4j`（Lombok）统一日志风格：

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

## 全局异常处理

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusinessException(BusinessException e) {
        return Result.fail(e.getCode(), e.getMessage());
    }
}
```

## 参考

- `rules/java8/coding-style.md` - Java 8 编码规范（遗留代码参考）
- `skills/backender/java/java17/SKILL.md` - Java 17 完整工作流
- `skills/backender/java/middleware.md` - 公司内部中间件
