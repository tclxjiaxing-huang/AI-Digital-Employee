# Java 编码风格

> 本文件继承 [../company/coding-style.md](../company/coding-style.md)，包含 Java 技术栈特定内容。

## 一、技术栈约束

### 1.1 版本约束

**项目必须明确标注使用的 Java 版本，禁止混用：**

| 版本 | Spring Boot | 主要特性 | 使用场景 |
|------|-------------|----------|----------|
| **Java 8** | 2.4.x | Lambda、Stream、Optional | 遗留系统、兼容性要求高的场景 |
| **Java 17** | 3.x | record、sealed class、Pattern Matching | 新项目、现代特性 |

**禁止事项：**
- Java 8 项目禁止使用 Java 9+ 新特性
- Java 17 项目禁止使用 preview features

### 1.2 框架约束（通用）

| 约束 | Java 8 | Java 17 | 禁止 |
|------|--------|---------|------|
| ORM | MyBatis-Plus 3.5.x | MyBatis-Plus 3.5.x+ | Spring Data JPA |
| Redis | Redisson | Redisson | StringRedisTemplate |
| Spring Boot | 2.4.4 | 3.x | 其他版本 |
| JSON | Jackson | Jackson | Gson |

## 二、格式化

- **google-java-format** 或 **Checkstyle** 用于强制执行
- 每个文件一个公开顶级类型
- 缩进：4 个空格

## 三、不可变性

### 3.1 Java 17：优先使用 record

```java
// ✅ 推荐 — Java 17 record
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
```

### 3.2 Java 8：class + final + 防御拷贝

```java
// Java 8 — 不可变值对象
public final class OrderSummary {
    private final Long id;
    private final String customerName;
    private final BigDecimal total;

    public OrderSummary(Long id, String customerName, BigDecimal total) {
        this.id = id;
        this.customerName = customerName;
        this.total = total;
    }

    public Long getId() { return id; }
    public String getCustomerName() { return customerName; }
    public BigDecimal getTotal() { return total; }
}

// Java 8 — final 字段，无 setter
public class Order {
    private final Long id;
    private final List<LineItem> items;

    public Order(Long id, List<LineItem> items) {
        this.id = id;
        this.items = new ArrayList<>(items); // 防御拷贝
    }

    public List<LineItem> getItems() {
        return Collections.unmodifiableList(items); // 返回不可变视图
    }
}
```

## 命名

遵循标准 Java 约定：

- 类、接口、枚举：`PascalCase`（如 `UserService`, `OrderStatusEnum`）
- 方法、字段、参数、局部变量：`camelCase`
- `static final` 常量：`UPPER_SNAKE_CASE`
- 包名：`全小写`（如 `com.company.project`）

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

// 错误
Optional<User> user = findById(id);
if (user.isPresent()) {  // 不要这样
    return user.get();
}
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

## 七、Streams

- 使用 streams 进行转换；保持管道简短（最多 3-4 个操作）
- 可读时优先使用方法引用：`.map(Order::getTotal)`
- 避免在 stream 操作中产生副作用
- 对于复杂逻辑，优先使用循环而非复杂的 stream 管道

## 八、Java 17 新特性（仅限 Java 17 项目）

### 8.1 Pattern Matching for switch

```java
// Java 17 — 更简洁的模式匹配
public String format(Object obj) {
    return switch (obj) {
        case Integer i -> String.format("int %d", i);
        case String s -> String.format("String %s", s);
        case null, default -> "unknown";
    };
}
```

### 8.2 Sealed Classes

```java
// Java 17 — 密封类限制继承层次
public sealed class Shape permits Circle, Rectangle, Square {
    // ...
}

public final class Circle extends Shape { /* ... */ }
public sealed class Rectangle extends Shape { /* ... */ }
public non-sealed class Square extends Shape { /* ... */ }
```

### 8.3 Text Blocks

```java
// Java 17 — 文本块
String json = """
        {
            "name": "%s",
            "age": %d
        }
        """.formatted(name, age);
```

## 九、MyBatis-Plus 规范

**禁止使用 Spring Data JPA，必须使用 MyBatis-Plus：**

```java
// 实体必须继承 BaseDO
@Data
@EqualsAndHashCode(callSuper = true)
@TableName(value = "user", autoResultMap = true)
public class UserDO extends BaseDO {
    @TableField("username")
    private String username;
}

// Mapper 必须继承 BaseMapper
public interface UserMapper extends BaseMapper<UserDO> {
}

// 枚举字段使用 @EnumValue
@EnumValue
private Integer status;
```

## 十、禁止的写法

### 10.1 通用禁止

| 禁止 | 替代方案 |
|------|----------|
| `StringRedisTemplate` | `RedissonClient` |
| `@Entity` / JPA 注解 | `@TableName` / MyBatis-Plus |
| `Optional` 作为字段 | 显式类型 + null 检查 |

### 10.2 Java 8 禁止

| 禁止 | 替代方案 |
|------|----------|
| `record` 类 | `class` + `final` |
| `var` 推断 | 显式类型声明 |
| Pattern Matching | 传统 if-else |
| Text Blocks | 字符串拼接 |

### 10.3 Java 17 禁止

| 禁止 | 替代方案 |
|------|----------|
| preview features | 正式特性 |
| `internal` 模块 | 公开 API |

## 参考

- `skills/java-backend/SKILL.md` - Java 完整工作流
- `skills/backender/java/middleware.md` - 公司内部中间件
- `rules/company/coding-style.md` - 公司统一编码规范
