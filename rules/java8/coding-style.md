# Java 8 编码风格

> 本文件继承 [../common/coding-style.md](../common/coding-style.md)，包含 **Java 8** 技术栈特定内容。

## 技术栈约束


| 约束 | 版本 |
| ---- | ---- |
| Java | 8 |
| Spring Boot | 2.4.x 常见基线 |
| ORM | MyBatis / MyBatis-Plus 常见基线 |
| Redis | Redisson 或项目现状 |
| JSON | Jackson |


**禁止事项：**

- 禁止使用 Java 9+ 新特性（record、var、Pattern Matching、Text Blocks 等）
- 禁止使用 Spring Boot 3.x
- 禁止使用 preview features

## 适用策略

- **存量优先**：Java 8 / 11 项目大多是历史项目，普通功能开发、修复和联调默认跟随项目现有 ORM、Redis 客户端、HTTP 客户端和 starter。
- **新模块收敛**：若历史项目允许在局部新增标准化模块，可优先采用更统一的 Java 8 兼容写法，但不要强行改造旧模块。
- **迁移单列**：升级到 Java 17、Spring Boot 3、切换 ORM 或 Redis 客户端时，必须作为显式迁移任务处理。

## 格式化

- **google-java-format** 或 **Checkstyle** 用于强制执行
- 每个文件一个公开顶级类型
- 缩进：4 个空格

## 不可变性（Java 8 方式）

**Java 8 不支持 record，使用 class + final + 防御拷贝：**

```java
// 好 — 不可变值对象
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

// 好 — final 字段，无 setter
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

## Streams（Java 8）

- 使用 streams 进行转换；保持管道简短（最多 3-4 个操作）
- 可读时优先使用方法引用：`.map(Order::getTotal)`
- 避免在 stream 操作中产生副作用
- 对于复杂逻辑，优先使用循环而非复杂的 stream 管道

## MyBatis-Plus 规范

**新模块默认使用 MyBatis 或 MyBatis-Plus；存量模块若已使用 JPA / JDBC / 现有持久化方案，普通功能开发应跟随现状，迁移需单独立项。以下代码片段仅适用于当前模块采用 MyBatis / MyBatis-Plus 的情况：**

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

## 新模块避免的写法


| 禁止                    | 替代方案                        |
| --------------------- | --------------------------- |
| `StringRedisTemplate` | `RedissonClient`            |
| `@Entity` / JPA 注解    | `@TableName` / MyBatis-Plus |
| `record` 类            | `class` + `final`           |
| `var` 推断              | 显式类型声明                      |
| `Optional` 作为字段       | 显式类型 + null 检查              |
| Pattern Matching      | 传统 if-else                  |
| Text Blocks           | 字符串拼接                       |


## 参考

- `rules/java17/coding-style.md` - Java 17 编码规范（对比参考）
- `skills/backender/java/java8/SKILL.md` - Java 8 完整工作流
- `skills/backender/java/middleware.md` - 公司内部中间件
