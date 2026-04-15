# Java 模式

> 本文件继承 [../common/patterns.md](../common/patterns.md)，包含 Java 特定设计模式。

## 项目结构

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

## Repository 模式

将数据访问封装在接口后面：

```java
public interface OrderRepository {
    Optional<Order> findById(Long id);
    List<Order> findAll();
    Order save(Order order);
    void deleteById(Long id);
}
```

## Service 层

业务逻辑在 service 类中；保持 controllers 和 repositories 精简：

```java
// Java 17 — record 作为 DTO
public class OrderService {
    private final OrderRepository orderRepository;
    private final PaymentGateway paymentGateway;

    public OrderService(OrderRepository orderRepository, PaymentGateway paymentGateway) {
        this.orderRepository = orderRepository;
        this.paymentGateway = paymentGateway;
    }

    public OrderSummary placeOrder(CreateOrderRequest request) {
        Order order = Order.from(request);
        paymentGateway.charge(order.total());
        Order saved = orderRepository.save(order);
        return OrderSummary.from(saved);
    }
}

// Java 8 — class 作为 DTO
public class OrderService {
    private final OrderRepository orderRepository;
    private final PaymentGateway paymentGateway;

    public OrderService(OrderRepository orderRepository, PaymentGateway paymentGateway) {
        this.orderRepository = orderRepository;
        this.paymentGateway = paymentGateway;
    }

    public OrderSummary placeOrder(CreateOrderRequest request) {
        Order order = Order.from(request);
        paymentGateway.charge(order.total());
        Order saved = orderRepository.save(order);
        return OrderSummary.from(saved);
    }
}
```

## 构造函数注入

始终使用构造函数注入 — 永远不要使用字段注入：

```java
// 好 — 构造函数注入（可测试，不可变）
public class NotificationService {
    private final EmailSender emailSender;

    public NotificationService(EmailSender emailSender) {
        this.emailSender = emailSender;
    }
}
```

## Builder 模式

用于具有许多可选参数的对象：

```java
// Java 17
public record SearchCriteria(
    String query,
    int page,
    int size,
    String sortBy
) {
    public SearchCriteria {
        if (page < 0) page = 0;
        if (size <= 0) size = 20;
        if (query == null) query = "";
        if (sortBy == null) sortBy = "id";
    }

    public static SearchCriteria of(String query) {
        return new SearchCriteria(query, 0, 20, "id");
    }
}

// Java 8 — 传统 Builder
public class SearchCriteria {
    private final String query;
    private final int page;
    private final int size;
    private final String sortBy;

    private SearchCriteria(Builder builder) {
        this.query = builder.query;
        this.page = builder.page;
        this.size = builder.size;
        this.sortBy = builder.sortBy;
    }

    public static class Builder {
        private String query = "";
        private int page = 0;
        private int size = 20;
        private String sortBy = "id";

        public Builder query(String query) { this.query = query; return this; }
        public Builder page(int page) { this.page = page; return this; }
        public Builder size(int size) { this.size = size; return this; }
        public Builder sortBy(String sortBy) { this.sortBy = sortBy; return this; }
        public SearchCriteria build() { return new SearchCriteria(this); }
    }

    public static Builder builder() { return new Builder(); }
}
```

## API 响应信封

一致的 API 响应：

```java
// Java 17 — record
public record ApiResponse<T>(boolean success, T data, String error) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null);
    }
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, null, message);
    }
}

// Java 8 — class
public class ApiResponse<T> {
    private final boolean success;
    private final T data;
    private final String error;

    private ApiResponse(boolean success, T data, String error) {
        this.success = success;
        this.data = data;
        this.error = error;
    }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null);
    }

    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, null, message);
    }

    public boolean isSuccess() { return success; }
    public T getData() { return data; }
    public String getError() { return error; }
}
```

## Redis（Redisson）

> 必须使用 Redisson，禁止 StringRedisTemplate。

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
