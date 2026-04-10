# Java编码规范

Spring Boot服务中可读、可维护Java（17+）代码的标准。

## 核心原则

- 清晰优于巧妙
- 默认不可变；最小化共享可变状态
- 快速失败并抛出有意义的异常
- 一致的命名和包结构

## 命名

```java
// 正确：类/Record使用PascalCase
public class MarketService {}
public record Money(BigDecimal amount, Currency currency) {}

// 正确：方法和字段使用camelCase
private final MarketRepository marketRepository;
public Market findBySlug(String slug) {}

// 正确：常量使用UPPER_SNAKE_CASE
private static final int MAX_PAGE_SIZE = 100;
```

## 不可变性

```java
// 正确：优先使用record和final字段
public record MarketDto(Long id, String name, MarketStatus status) {}

public class Market {
  private final Long id;
  private final String name;
  // 只提供getter，不提供setter
}
```

## Optional使用

```java
// 正确：find*方法返回Optional
Optional<Market> market = marketRepository.findBySlug(slug);

// 正确：使用map/flatMap而不是get()
return market
    .map(MarketResponse::from)
    .orElseThrow(() -> new EntityNotFoundException("Market not found"));
```

## 流最佳实践

```java
// 正确：使用流进行转换，保持管道简短
List<String> names = markets.stream()
    .map(Market::name)
    .filter(Objects::nonNull)
    .toList();

// 错误：避免复杂的嵌套流；为清晰起见优先使用循环
```

## 异常

- 对领域错误使用非受检异常；用上下文包装技术异常
- 创建特定领域的异常（如 `MarketNotFoundException`）
- 除非重新抛出或在中央记录，否则避免宽泛的 `catch (Exception ex)`

```java
throw new MarketNotFoundException(slug);
```

## 泛型和类型安全

- 避免原始类型；声明泛型参数
- 为可重用工具优先使用有界泛型

```java
public <T extends Identifiable> Map<Long, T> indexById(Collection<T> items) { ... }
```

## 项目结构（Maven/Gradle）

```
src/main/java/com/example/app/
  config/
  controller/
  service/
  repository/
  domain/
  dto/
  util/
src/main/resources/
  application.yml
src/test/java/... (镜像main)
```

## 应避免的代码味道

- 长参数列表 -> 使用DTO/建造者
- 深层嵌套 -> 提前返回
- 魔法数字 -> 使用命名常量
- 静态可变状态 -> 优先使用依赖注入
- 静默catch块 -> 记录并采取行动或重新抛出

## 日志记录

```java
private static final Logger log = LoggerFactory.getLogger(MarketService.class);
log.info("fetch_market slug={}", slug);
log.error("failed_fetch_market slug={}", slug, ex);
```

## 空处理

- 仅在不可避免时接受 `@Nullable`；否则使用 `@NonNull`
- 在输入上使用Bean验证（`@NotNull`、`@NotBlank`）

## 测试期望

- JUnit 5 + AssertJ用于流式断言
- Mockito用于模拟；尽可能避免部分模拟
- 偏好确定性测试；无隐藏的sleep

**记住**：保持代码有意、类型化且可观察。除非确有必要，否则为可维护性优化，而非微优化。
