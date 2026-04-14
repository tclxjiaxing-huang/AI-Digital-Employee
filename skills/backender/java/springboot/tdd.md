# Spring Boot TDD

使用 JUnit 5、Mockito、MockMvc、Testcontainers 和 JaCoCo 进行 Spring Boot 测试驱动开发。

## 何时使用

- 新功能或端点
- Bug 修复或重构
- 添加数据访问逻辑或安全规则

## 工作流

1. 先写测试（RED）
2. 实现最小代码（GREEN）
3. 重构（REFACTOR）
4. 强制覆盖率（JaCoCo）

## 单元测试

```java
@ExtendWith(MockitoExtension.class)
class MarketServiceTest {
  @Mock MarketRepository repo;
  @InjectMocks MarketService service;

  @Test
  void createsMarket() {
    CreateMarketRequest req = new CreateMarketRequest("name", "desc", Instant.now(), List.of("cat"));
    when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));

    Market result = service.create(req);

    assertThat(result.name()).isEqualTo("name");
    verify(repo).save(any());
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
    when(marketService.list(any())).thenReturn(Page.empty());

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
@ActiveProfiles("test")
class MarketIntegrationTest {
  @Autowired MockMvc mockMvc;

  @Test
  void createsMarket() throws Exception {
    mockMvc.perform(post("/api/markets")
        .contentType(MediaType.APPLICATION_JSON)
        .content("""
          {"name":"Test","description":"Desc","endDate":"2030-01-01T00:00:00Z","categories":["general"]}
          """))
      .andExpect(status().isCreated());
  }
}
```

## 持久层测试

```java
@SpringBootTest
@MapperScan("com.company.project.mapper")
@Import(TestContainersConfig.class)
class MarketMapperTest {
  @Autowired MarketMapper marketMapper;

  @Test
  void insertsAndFinds() {
    MarketDO entity = new MarketDO();
    entity.setName("Test");
    marketMapper.insert(entity);

    MarketDO found = marketMapper.selectOne(
        Wrappers.<MarketDO>lambdaQuery().eq(MarketDO::getName, "Test"));
    assertThat(found).isNotNull();
  }
}
```

## 覆盖率配置

```xml
<plugin>
  <groupId>org.jacoco</groupId>
  <artifactId>jacoco-maven-plugin</artifactId>
  <version>0.8.14</version>
  <executions>
    <execution>
      <goals><goal>prepare-agent</goal></goals>
    </execution>
    <execution>
      <id>report</id>
      <phase>verify</phase>
      <goals><goal>report</goal></goals>
    </execution>
  </executions>
</plugin>
```

## CI 命令

- Maven: `mvn -T 4 test` 或 `mvn verify`
- Gradle: `./gradlew test jacocoTestReport`
