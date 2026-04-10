# Spring Boot Testing

使用 JUnit 5、Mockito、MockMvc、Testcontainers 进行 Spring Boot 测试。

## 工作流

1. 先写测试（RED）
2. 实现最小代码（GREEN）
3. 重构（REFACTOR）
4. 强制覆盖率

## 单元测试

```java
@ExtendWith(MockitoExtension.class)
class MarketServiceTest {
  @Mock MarketRepository repo;
  @InjectMocks MarketService service;

  @Test
  void createsMarket() {
    when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));
    Market result = service.create(req);
    assertThat(result.name()).isEqualTo("name");
  }
}
```

## Web 层测试

```java
@WebMvcTest(MarketController.class)
class MarketControllerTest {
  @Autowired MockMvc mockMvc;
  @MockBean MarketService marketService;

  @Test
  void returnsMarkets() throws Exception {
    mockMvc.perform(get("/api/markets"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.content").isArray());
  }
}
```

## 集成测试

```java
@SpringBootTest
@AutoConfigureMockMvc
class MarketIntegrationTest {
  @Test
  void createsMarket() throws Exception {
    mockMvc.perform(post("/api/markets")
        .contentType(MediaType.APPLICATION_JSON)
        .content(json))
      .andExpect(status().isCreated());
  }
}
```

## 覆盖率配置

```xml
<plugin>
  <groupId>org.jacoco</groupId>
  <artifactId>jacoco-maven-plugin</artifactId>
  <version>0.8.14</version>
</plugin>
```
