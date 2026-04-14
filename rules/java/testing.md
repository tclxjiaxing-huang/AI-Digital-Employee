# Java 测试规范

> 本文件继承 [common/testing.md](../common/testing.md)，包含 Java 特定测试规范。

## 一、测试框架

| 类型 | 框架 | Java 8 | Java 17 | 用途 |
|------|------|--------|---------|------|
| 单元测试 | **JUnit 5** | ✅ | ✅ | 业务逻辑测试 |
| Mock | **Mockito** | ✅ | ✅ | 依赖模拟 |
| 断言 | **AssertJ** | ✅ | ✅ | 流畅断言 |
| 集成测试 | **Testcontainers** | ✅ | ✅ | 容器化测试 |
| 参数化 | **JUnit 5** `@ParameterizedTest` | ✅ | ✅ | 多场景测试 |
| Mock 静态 | **Mockk** | - | ✅ | Kotlin 静态方法 |

### 安装依赖

```xml
<!-- Maven -->
<dependencies>
    <!-- JUnit 5 -->
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.10.0</version>
        <scope>test</scope>
    </dependency>

    <!-- AssertJ -->
    <dependency>
        <groupId>org.assertj</groupId>
        <artifactId>assertj-core</artifactId>
        <version>3.24.2</version>
        <scope>test</scope>
    </dependency>

    <!-- Mockito -->
    <dependency>
        <groupId>org.mockito</groupId>
        <artifactId>mockito-core</artifactId>
        <version>5.7.0</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.mockito</groupId>
        <artifactId>mockito-junit-jupiter</artifactId>
        <version>5.7.0</version>
        <scope>test</scope>
    </dependency>

    <!-- Testcontainers -->
    <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>testcontainers</artifactId>
        <version>1.19.3</version>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>postgresql</artifactId>
        <version>1.19.3</version>
        <scope>test</scope>
    </dependency>

    <!-- H2 (Java 8) 或 Testcontainers (Java 17) -->
    <dependency>
        <groupId>com.h2database</groupId>
        <artifactId>h2</artifactId>
        <version>2.2.224</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

## 二、测试分层架构

### 2.1 四层测试模型

```
┌─────────────────────────────────────────────────────────────┐
│                    E2E Tests                               │
│         真实 HTTP 调用，完整 Runtime（DB/Redis/MQ）           │
├─────────────────────────────────────────────────────────────┤
│                 Integration Tests (集成测试)                  │
│          真实数据库，Mock 外部服务                           │
├─────────────────────────────────────────────────────────────┤
│                  Unit Tests (单元测试)                       │
│               Mock 所有依赖，仅测业务逻辑                    │
├─────────────────────────────────────────────────────────────┤
│                  Contract Tests (契约测试)                  │
│                    API 接口契约验证                         │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 各层特点

| 层级 | 速度 | 真实性 | 隔离性 | 使用场景 |
|------|------|--------|--------|----------|
| Unit | ~1ms | 低 | 高 | 业务逻辑、TDD |
| Integration | ~100ms | 中 | 中 | Repository、Service |
| E2E | ~1s | 高 | 低 | API、完整流程 |

## 三、Test Runtime 规范

### 3.1 为什么需要 Runtime

```
单元测试（Mock）→ 业务逻辑正确
     ↓
集成测试（真实DB）→ 数据层正确
     ↓
E2E 测试（完整Runtime）→ 部署正确
```

**关键点**：TDD 的"绿"不只是跑通，而是验证**真实的运行时行为**。

### 3.2 Runtime 组件矩阵

| 组件 | 用途 | 测试方式 | 本地启动 |
|------|------|----------|----------|
| PostgreSQL | 主数据库 | Testcontainers / H2 | `docker compose up -d postgres` |
| Redis | 缓存/会话 | Testcontainers / Embedded | `docker compose up -d redis` |
| RabbitMQ | 消息队列 | Testcontainers / Mock | `docker compose up -d rabbitmq` |
| MySQL | 兼容 MySQL 的场景 | Testcontainers | `docker compose up -d mysql` |
| S3 | 文件存储 | LocalStack / Mock | `docker compose up -d localstack` |

### 3.3 开发环境 Runtime 启动

```bash
# 启动完整测试 Runtime
docker compose -f docker-compose.test.yml up -d

# 等待服务就绪
docker compose -f docker-compose.test.yml exec -T postgres pg_isready -U test -d testdb

# 查看 Runtime 状态
docker compose -f docker-compose.test.yml ps

# 停止 Runtime
docker compose -f docker-compose.test.yml down -v
```

### 3.4 docker-compose.test.yml 示例

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: testdb
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5432:5432"
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test -d testdb"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  localstack:
    image: localstack/localstack
    ports:
      - "4566:4566"
    environment:
      SERVICES: s3
      DEBUG: 1
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:4566/_localstack/health"]
      interval: 30s
      timeout: 20s
      retries: 3

volumes:
  postgres_test_data:
```

## 四、测试组织

### 4.1 目录结构

```
src/
├── main/java/com/company/
│   └── modules/
│       └── tasks/
│           ├── domain/
│           │   └── Task.java
│           ├── application/
│           │   └── TaskService.java
│           └── infrastructure/
│               └── persistence/
│                   └── TaskRepositoryImpl.java
│
└── test/java/com/company/
    └── modules/
        └── tasks/
            ├── unit/                    # 单元测试
            │   ├── TaskServiceTest.java
            │   └── TaskValidatorTest.java
            ├── integration/              # 集成测试
            │   └── TaskRepositoryIT.java
            └── e2e/                     # E2E 测试
                └── TaskWorkflowTest.java
```

### 4.2 命名规范

```java
// 类名: <ClassName>Test 或 <ClassName>IT
class OrderServiceTest { }              // 单元测试
class OrderRepositoryIT { }            // 集成测试
class OrderWorkflowE2ETest { }         // E2E 测试

// 方法名: should_<场景>_<结果>
@Test
@DisplayName("should_return_order_when_order_exists")
void should_returnOrder_when_orderExists() { }

// 或传统命名
@Test
void findById_existingOrder_returnsOrder() { }
```

## 五、单元测试

### 5.1 Java 17 单元测试（推荐）

```java
// Java 17 — 使用 record 作为 DTO
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    @DisplayName("创建订单成功")
    void should_createOrder_success() {
        // Given
        var request = new CreateOrderRequest("Alice", List.of(1L, 2L));
        var order = new Order(1L, "Alice", List.of(), OrderStatus.PENDING);

        when(orderRepository.save(any(Order.class))).thenReturn(order);

        // When
        var result = orderService.createOrder(request);

        // Then
        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.customerName()).isEqualTo("Alice");
        assertThat(result.status()).isEqualTo(OrderStatus.PENDING);

        verify(orderRepository).save(any(Order.class));
    }

    @Test
    @DisplayName("订单不存在时抛出异常")
    void should_throwNotFoundException_when_orderNotExists() {
        // Given
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        // When / Then
        assertThatThrownBy(() -> orderService.findById(999L))
            .isInstanceOf(OrderNotFoundException.class)
            .hasMessageContaining("999");
    }

    @ParameterizedTest
    @MethodSource("invalidOrderRequests")
    @DisplayName("无效请求抛出验证异常")
    void should_throwValidationException_when_invalidRequest(CreateOrderRequest request) {
        assertThatThrownBy(() -> orderService.createOrder(request))
            .isInstanceOf(ValidationException.class);
    }

    static Stream<CreateOrderRequest> invalidOrderRequests() {
        return Stream.of(
            new CreateOrderRequest("", List.of()),        // 空客户名
            new CreateOrderRequest("A", List.of())        // 无商品
        );
    }
}
```

### 5.2 Java 8 单元测试

```java
// Java 8 — 使用 class 作为 DTO
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    private OrderService orderService;

    @Before
    public void setUp() {
        orderService = new OrderService(orderRepository);
    }

    @Test
    @DisplayName("创建订单成功")
    public void should_createOrder_success() {
        // Given
        CreateOrderRequest request = new CreateOrderRequest("Alice", Arrays.asList(1L, 2L));
        Order order = new Order(1L, "Alice", Collections.emptyList(), OrderStatus.PENDING);

        when(orderRepository.save(any(Order.class))).thenReturn(order);

        // When
        Order result = orderService.createOrder(request);

        // Then
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getCustomerName()).isEqualTo("Alice");

        verify(orderRepository).save(any(Order.class));
    }

    @Test
    @DisplayName("订单不存在时抛出异常")
    public void should_throwNotFoundException_when_orderNotExists() {
        // Given
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        // When / Then
        thrown.expect(OrderNotFoundException.class);
        orderService.findById(999L);
    }
}
```

## 六、集成测试

### 6.1 Testcontainers（推荐）

```java
@Testcontainers
class OrderRepositoryIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
        .withDatabaseName("testdb")
        .withUsername("test")
        .withPassword("test");

    private OrderRepository repository;

    @BeforeEach
    void setUp() {
        var dataSource = new PGSimpleDataSource();
        dataSource.setURL(postgres.getJdbcUrl());
        dataSource.setUser(postgres.getUsername());
        dataSource.setPassword(postgres.getPassword());

        repository = new JdbcOrderRepository(dataSource);
        repository.createTable(); // 初始化表结构
    }

    @Test
    @DisplayName("保存并查询订单")
    void should_saveAndFindById() {
        // Given
        Order order = new Order(null, "Bob", Collections.emptyList(), OrderStatus.PENDING);

        // When
        Order saved = repository.save(order);
        Optional<Order> found = repository.findById(saved.getId());

        // Then
        assertThat(found).isPresent();
        assertThat(found.get().getCustomerName()).isEqualTo("Bob");
    }
}
```

### 6.2 H2 内存数据库（Java 8 简单场景）

```java
// application-test.yml
spring:
  datasource:
    url: jdbc:h2:mem:testdb;MODE=PostgreSQL;DB_CLOSE_DELAY=-1
    driver-class-name: org.h2.Driver
  jpa:
    hibernate:
      ddl-auto: create-drop
  h2:
    console:
      enabled: false

@ActiveProfiles("test")
@DataJpaTest
class OrderRepositoryTest {

    @Autowired
    private OrderRepository repository;

    @Test
    void should_saveAndFindById() {
        Order order = new Order(null, "Test", OrderStatus.PENDING);
        Order saved = repository.save(order);

        Optional<Order> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getCustomerName()).isEqualTo("Test");
    }
}
```

## 七、E2E 测试

### 7.1 REST API E2E

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
class TaskApiE2ETest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @LocalServerPort
    private int port;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Test
    @DisplayName("完整任务流程：创建 → 查询 → 更新 → 删除")
    void should_completeTaskWorkflow() throws Exception {
        // 1. 创建任务
        String createJson = """
            {
                "projectId": "proj_001",
                "title": "E2E 测试任务",
                "assignedRole": "DEVELOPER"
            }
            """;

        HttpRequest createRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(createJson))
            .build();

        HttpResponse<String> createResponse = httpClient.send(createRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(createResponse.statusCode()).isEqualTo(HttpStatus.CREATED.value());

        String taskId = objectMapper.readTree(createResponse.body()).get("id").asText();

        // 2. 查询任务
        HttpRequest getRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks/" + taskId))
            .GET()
            .build();

        HttpResponse<String> getResponse = httpClient.send(getRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(getResponse.statusCode()).isEqualTo(HttpStatus.OK.value());
        assertThat(getResponse.body()).contains("E2E 测试任务");

        // 3. 更新任务
        String updateJson = """
            {
                "status": "IN_PROGRESS"
            }
            """;

        HttpRequest updateRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks/" + taskId))
            .header("Content-Type", "application/json")
            .PATCH(HttpRequest.BodyPublishers.ofString(updateJson))
            .build();

        HttpResponse<String> updateResponse = httpClient.send(updateRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(updateResponse.statusCode()).isEqualTo(HttpStatus.OK.value());
    }
}
```

## 八、TDD 流程

### 8.1 完整的 TDD 循环

```
┌──────────────────────────────────────────────────────────────┐
│  1. RED: 写测试（跑 E2E Runtime）                            │
│     - 启动 Runtime: docker compose -f docker-compose.test.yml up │
│     - 写失败的测试                                            │
│     - 运行: mvn test -Dtest=*E2ETest                         │
│     - 确认测试失败                                            │
├──────────────────────────────────────────────────────────────┤
│  2. GREEN: 最小实现                                          │
│     - 实现最小代码让测试通过                                   │
│     - 运行: mvn test -Dtest=*E2ETest                         │
│     - 确认测试通过                                            │
├──────────────────────────────────────────────────────────────┤
│  3. REFACTOR: 重构                                           │
│     - 优化代码结构                                            │
│     - 运行: mvn test -DfailIfNoTests=false                   │
│     - 确认所有测试通过 + 覆盖率达标                            │
├──────────────────────────────────────────────────────────────┤
│  4. 提交                                                     │
│     - 代码合并前运行完整测试套件                               │
│     - docker compose down  # 停止 Runtime                     │
└──────────────────────────────────────────────────────────────┘
```

### 8.2 TDD 启动脚本

```bash
#!/bin/bash
# scripts/tdd.sh

set -e

echo "=== 启动测试 Runtime ==="
docker compose -f docker-compose.test.yml up -d

# 等待服务就绪
echo "=== 等待服务就绪 ==="
until docker compose -f docker-compose.test.yml exec -T postgres pg_isready -U test -d testdb; do
    echo "等待 postgres..."
    sleep 1
done

until docker compose -f docker-compose.test.yml exec -T redis redis-cli ping | grep -q PONG; do
    echo "等待 redis..."
    sleep 1
done

echo "=== Runtime 就绪，运行测试 ==="
mvn test -DfailIfNoTests=false "$@"

echo "=== 测试完成，停止 Runtime ==="
docker compose -f docker-compose.test.yml down
```

### 8.3 禁止事项

- **禁止跳过 Runtime 直接声称"TDD 完成"**
- **禁止只跑单元测试就交付**
- **禁止 E2E 测试只覆盖正常路径**
- **禁止测试依赖外部测试环境（必须本地可跑）**

## 九、覆盖率

### 9.1 覆盖率目标

| 层级 | 目标 | 说明 |
|------|------|------|
| Service 层 | 80%+ | 业务逻辑必须高覆盖 |
| Repository 层 | 70%+ | 数据访问逻辑 |
| 整体 | 60%+ | 全项目覆盖率 |

### 9.2 JaCoCo 配置

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jacoco</groupId>
    <artifactId>jacoco-maven-plugin</artifactId>
    <version>0.8.11</version>
    <executions>
        <execution>
            <goals>
                <goal>prepare-agent</goal>
            </goals>
        </execution>
        <execution>
            <id>report</id>
            <phase>test</phase>
            <goals>
                <goal>report</goal>
            </goals>
        </execution>
        <execution>
            <id>check</id>
            <goals>
                <goal>check</goal>
            </goals>
            <configuration>
                <rules>
                    <rule>
                        <element>BUNDLE</element>
                        <limits>
                            <limit>
                                <counter>LINE</counter>
                                <value>COVEREDRATIO</value>
                                <minimum>0.60</minimum>
                            </limit>
                            <limit>
                                <counter>CLASS</counter>
                                <value>COVEREDRATIO</value>
                                <minimum>0.80</minimum>
                            </limit>
                        </limits>
                    </rule>
                </rules>
            </configuration>
        </execution>
    </executions>
</plugin>
```

### 9.3 运行覆盖率

```bash
# 生成覆盖率报告
mvn test jacoco:report

# 查看 HTML 报告
open target/site/jacoco/index.html

# 检查覆盖率
mvn test jacoco:check
```

## 十、CI/CD 中的测试

### 10.1 GitHub Actions 示例

```yaml
# .github/workflows/test.yml

name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: testdb
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:7
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'

      - name: Cache Maven packages
        uses: actions/cache@v3
        with:
          path: ~/.m2/repository
          key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
          restore-keys: ${{ runner.os }}-m2

      - name: Run tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379/0
        run: |
          mvn test -B -DfailIfNoTests=false

      - name: Run integration tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/testdb
          REDIS_URL: redis://localhost:6379/0
        run: |
          mvn test -B -Dtest=*IT

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: target/site/jacoco/jacoco.xml
```

## 十一、参考

- `rules/common/testing.md` - 通用测试规范
- `rules/java/coding-style.md` - Java 编码规范
- `rules/common/ddd.md` - DDD 领域划分规范
- `skills/java-backend/SKILL.md` - Java 测试高级模式
