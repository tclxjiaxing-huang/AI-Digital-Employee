# Java 17 测试规范

> 本文件继承 [../common/testing.md](../common/testing.md)，包含 **Java 17** 技术栈测试规范。

## 测试框架

| 类型 | 框架 | 用途 |
|------|------|------|
| 单元测试 | **JUnit 5** | 业务逻辑测试 |
| Mock | **Mockito** | 依赖模拟 |
| 断言 | **AssertJ** | 流畅断言 |
| 集成测试 | **Testcontainers** | 容器化测试 |
| 参数化 | **JUnit 5** `@ParameterizedTest` | 多场景测试 |
| Mock 静态 | **Mockk** | Kotlin 静态方法 |

### Maven 依赖

```xml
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
    <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>localstack</artifactId>
        <version>1.19.3</version>
        <scope>test</scope>
    </dependency>
</dependencies>
```

## 测试分层架构

### 四层测试模型

```
┌─────────────────────────────────────────────────────────────┐
│                    E2E Tests                               │
│         真实 HTTP 调用，完整 Runtime（DB/Redis/MQ/S3）       │
├─────────────────────────────────────────────────────────────┤
│                 Integration Tests (集成测试)                 │
│          真实数据库，Mock 外部服务                          │
├─────────────────────────────────────────────────────────────┤
│                  Unit Tests (单元测试)                      │
│               Mock 所有依赖，仅测业务逻辑                   │
├─────────────────────────────────────────────────────────────┤
│                  Contract Tests (契约测试)                  │
│                    API 接口契约验证                         │
└─────────────────────────────────────────────────────────────┘
```

### 各层特点

| 层级 | 速度 | 真实性 | 隔离性 | 使用场景 |
|------|------|--------|--------|----------|
| Unit | ~1ms | 低 | 高 | 业务逻辑、TDD |
| Integration | ~100ms | 中 | 中 | Repository、Service |
| E2E | ~1s | 高 | 低 | API、完整流程 |

## Test Runtime 规范

### Runtime 组件矩阵

| 组件 | 用途 | 测试方式 | 本地启动 |
|------|------|----------|----------|
| PostgreSQL | 主数据库 | Testcontainers | `docker compose up -d postgres` |
| Redis | 缓存/会话 | Testcontainers | `docker compose up -d redis` |
| RabbitMQ | 消息队列 | Testcontainers | `docker compose up -d rabbitmq` |
| S3 | 文件存储 | Testcontainers LocalStack | `docker compose up -d localstack` |
| MySQL | 兼容 MySQL 的场景 | Testcontainers | `docker compose up -d mysql` |

### 开发环境 Runtime 启动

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

### docker-compose.test.yml

```yaml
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

## 测试组织

### 目录结构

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

### 命名规范

```java
// 类名: <ClassName>Test 或 <ClassName>IT
class OrderServiceTest { }              // 单元测试
class OrderRepositoryIT { }            // 集成测试
class OrderWorkflowE2ETest { }         // E2E 测试

// 方法名: should_<场景>_<结果>
@Test
@DisplayName("should_return_order_when_order_exists")
void should_returnOrder_when_orderExists() { }
```

## 单元测试

### Java 17 单元测试（推荐）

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

### Mockito 常用用法

```java
// Mock 返回值
when(mockRepository.findById(1L)).thenReturn(Optional.of(entity));

// Mock void 方法
doNothing().when(mockService).deleteById(1L);

// Mock 异常
when(mockRepository.findById(1L)).thenThrow(new NotFoundException());

// ArgumentCaptor
var captor = ArgumentCaptor.forClass(Order.class);
verify(mockRepository).save(captor.capture());
assertThat(captor.getValue().name()).isEqualTo("Test");

// Answer
when(mockRepository.findById(anyLong())).thenAnswer(invocation -> {
    Long id = invocation.getArgument(0);
    return Optional.of(new Order(id, "Order-" + id));
});
```

## 集成测试

### Testcontainers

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
        repository.createTable();
    }

    @Test
    @DisplayName("保存并查询订单")
    void should_saveAndFindById() {
        // Given
        var order = new Order(null, "Bob", Collections.emptyList(), OrderStatus.PENDING);

        // When
        var saved = repository.save(order);
        var found = repository.findById(saved.getId());

        // Then
        assertThat(found).isPresent();
        assertThat(found.get().getCustomerName()).isEqualTo("Bob");
    }
}
```

### S3 集成测试（使用 LocalStack）

```java
@Testcontainers
class S3StorageServiceIT {

    @Container
    static LocalStackContainer localstack = new LocalStackContainer("localstack/localstack")
        .withServices(LocalStackContainer.Service.S3);

    private S3Client s3Client;

    @BeforeEach
    void setUp() {
        s3Client = S3Client.builder()
            .endpointOverride(localstack.getEndpoint())
            .credentialsProvider(StaticCredentialsProvider.create(
                AwsBasicCredentials.create("test", "test")))
            .region(Region.of(localstack.getRegion()))
            .build();
    }

    @Test
    @DisplayName("上传并下载文件")
    void should_uploadAndDownload() {
        // Given
        var bucket = "test-bucket";
        var key = "test/file.txt";
        var content = "Hello, World!";

        // Create bucket
        s3Client.createBucket(CreateBucketRequest.builder().bucket(bucket).build());

        // Upload
        s3Client.putObject(
            PutObjectRequest.builder().bucket(bucket).key(key).build(),
            RequestBody.fromBytes(content.getBytes())
        );

        // Download
        var response = s3Client.getObject(
            GetObjectRequest.builder().bucket(bucket).key(key).build(),
            ResponseTransformer.toBytes()
        );

        assertThat(new String(response.asByteArray())).isEqualTo(content);
    }
}
```

## E2E 测试

### REST API E2E（Java 17 HttpClient）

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

        var createRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(createJson))
            .build();

        var createResponse = httpClient.send(createRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(createResponse.statusCode()).isEqualTo(HttpStatus.CREATED.value());

        String taskId = objectMapper.readTree(createResponse.body()).get("id").asText();

        // 2. 查询任务
        var getRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks/" + taskId))
            .GET()
            .build();

        var getResponse = httpClient.send(getRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(getResponse.statusCode()).isEqualTo(HttpStatus.OK.value());
        assertThat(getResponse.body()).contains("E2E 测试任务");

        // 3. 更新任务
        String updateJson = """
            {
                "status": "IN_PROGRESS"
            }
            """;

        var updateRequest = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:" + port + "/api/v1/tasks/" + taskId))
            .header("Content-Type", "application/json")
            .PATCH(HttpRequest.BodyPublishers.ofString(updateJson))
            .build();

        var updateResponse = httpClient.send(updateRequest,
            HttpResponse.BodyHandlers.ofString());

        assertThat(updateResponse.statusCode()).isEqualTo(HttpStatus.OK.value());
    }
}
```

## TDD 流程

### 完整的 TDD 循环

```
┌──────────────────────────────────────────────────────────────┐
│  1. RED: 写测试（跑 E2E Runtime）                           │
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
│  3. REFACTOR: 重构                                          │
│     - 优化代码结构                                            │
│     - 运行: mvn test -DfailIfNoTests=false                   │
│     - 确认所有测试通过 + 覆盖率达标                            │
├──────────────────────────────────────────────────────────────┤
│  4. 提交                                                    │
│     - 代码合并前运行完整测试套件                               │
│     - docker compose down  # 停止 Runtime                     │
└──────────────────────────────────────────────────────────────┘
```

### TDD 启动脚本

```bash
#!/bin/bash
# scripts/tdd.sh

set -e

echo "=== 启动测试 Runtime ==="
docker compose -f docker-compose.test.yml up -d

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

### 禁止事项

- **禁止跳过 Runtime 直接声称"TDD 完成"**
- **禁止只跑单元测试就交付**
- **禁止 E2E 测试只覆盖正常路径**
- **默认要求测试可在本地或 CI 重复运行；若依赖共享环境、沙箱或云资源，必须显式说明前置条件、替代方案和不可控风险**

## 覆盖率

### 覆盖率目标

| 层级 | 目标 | 说明 |
|------|------|------|
| Service 层 | 新项目可追求 80%+ | 存量项目优先覆盖触达业务逻辑与关键回归风险 |
| Repository 层 | 新项目可追求 70%+ | 存量项目优先补数据访问主路径与失败路径 |
| 整体 | 新项目可追求 60%+ | 老项目不强推统一阈值，重点是不倒退 |

### JaCoCo 配置

```xml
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

### 运行覆盖率

```bash
# 生成覆盖率报告
mvn test jacoco:report

# 查看 HTML 报告
open target/site/jacoco/index.html

# 检查覆盖率
mvn test jacoco:check
```

## CI/CD

### GitHub Actions

```yaml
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

      - name: Set up JDK 17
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

## 参考

- `rules/common/testing.md` - 通用测试规范
- `rules/java8/testing.md` - Java 8 测试规范（对比参考）
- `skills/backender/java/java17/SKILL.md` - Java 17 完整工作流
