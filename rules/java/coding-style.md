# Java 编码风格

> 本文件继承 [common/coding-style.md](../common/coding-style.md)，包含 Java 特定内容。

## 格式化

- **google-java-format** 或 **Checkstyle**（Google 或 Sun 风格）用于强制执行
- 每个文件一个公开顶级类型
- 一致的缩进：2 或 4 个空格（匹配项目标准）

## 不可变性

- 优先使用 `record` 表示值类型（Java 16+）
- 默认将字段标记为 `final` — 仅在需要时才使用可变状态
- 从公开 API 返回防御副本：`List.copyOf()`、`Map.copyOf()`、`Set.copyOf()`
- 写时复制：返回新实例而非修改现有实例

```java
// 好 — 不可变值类型
public record OrderSummary(Long id, String customerName, BigDecimal total) {}

// 好 — final 字段，无 setter
public class Order {
    private final Long id;
    private final List<LineItem> items;

    public List<LineItem> getItems() {
        return List.copyOf(items);
    }
}
```

## 命名

遵循标准 Java 约定：
- 类、接口、record、枚举：`PascalCase`
- 方法、字段、参数、局部变量：`camelCase`
- `static final` 常量：`SCREAMING_SNAKE_CASE`

## 现代 Java 特性

使用现代语言特性提升清晰度：
- **Records** 用于 DTO 和值类型（Java 16+）
- **Sealed classes** 用于封闭类型层次结构（Java 17+）
- **Pattern Matching** 配合 `instanceof` — 无需显式转换（Java 16+）
- **Text blocks** 用于多行字符串（Java 15+）
- **Switch expressions** 配合箭头语法（Java 14+）

## Optional 使用

- 对可能没有结果的 finder 方法返回 `Optional<T>`
- 使用 `map()`、`flatMap()`、`orElseThrow()` — 永远不要在没有 `isPresent()` 的情况下调用 `get()`
- 永远不要将 `Optional` 用作字段类型或方法参数

## 错误处理

- 优先对领域错误使用非受检异常
- 创建扩展 `RuntimeException` 的领域特定异常
- 避免使用宽泛的 `catch (Exception e)`，除非在顶层处理器中
- 在异常消息中包含上下文

## Streams

- 使用 streams 进行转换；保持管道简短（最多 3-4 个操作）
- 可读时优先使用方法引用：`.map(Order::getTotal)`
- 避免在 stream 操作中产生副作用
- 对于复杂逻辑，优先使用循环而非复杂的 stream 管道

## 参考

参见 skill: `java-coding-standards` 获取完整的编码标准和示例。
参见 skill: `jpa-patterns` 获取 JPA/Hibernate 实体设计模式。
