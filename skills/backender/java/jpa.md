# JPA/Hibernate Patterns

用于实体设计、关系、查询优化、事务、审计、索引、分页和 Spring Boot 连接池的 JPA/Hibernate 模式。

## 何时使用

- 设计 JPA 实体和表映射
- 定义关系（@OneToMany, @ManyToOne, @ManyToMany）
- 优化查询（N+1 防护、fetch 策略、投影）
- 配置事务、审计或软删除
- 设置分页、排序或自定义仓储方法
- 调优连接池（HikariCP）或二级缓存

## 实体设计

```java
@Entity
@Table(name = "markets", indexes = {
  @Index(name = "idx_markets_slug", columnList = "slug", unique = true)
})
@EntityListeners(AuditingEntityListener.class)
public class MarketEntity {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 200)
  private String name;

  @Column(nullable = false, unique = true, length = 120)
  private String slug;

  @Enumerated(EnumType.STRING)
  private MarketStatus status = MarketStatus.ACTIVE;

  @CreatedDate private Instant createdAt;
  @LastModifiedDate private Instant updatedAt;
}

// 启用审计
@Configuration
@EnableJpaAuditing
class JpaConfig {}
```

## 关系和 N+1 防护

```java
@OneToMany(mappedBy = "market", cascade = CascadeType.ALL, orphanRemoval = true)
private List<PositionEntity> positions = new ArrayList<>();

// 使用 JOIN FETCH 避免 N+1
@Query("select m from MarketEntity m left join fetch m.positions where m.id = :id")
Optional<MarketEntity> findWithPositions(@Param("id") Long id);

// 默认使用懒加载；对于读取路径使用 DTO 投影
```

## 仓储模式

```java
public interface MarketRepository extends JpaRepository<MarketEntity, Long> {
  Optional<MarketEntity> findBySlug(String slug);

  @Query("select m from MarketEntity m where m.status = :status")
  Page<MarketEntity> findByStatus(@Param("status") MarketStatus status, Pageable pageable);
}

// 使用投影
public interface MarketSummary {
  Long getId();
  String getName();
  MarketStatus getStatus();
}

Page<MarketSummary> findAllBy(Pageable pageable);
```

## 事务

```java
@Transactional
public Market updateStatus(Long id, MarketStatus status) {
  MarketEntity entity = repo.findById(id)
      .orElseThrow(() -> new EntityNotFoundException("Market"));
  entity.setStatus(status);
  return Market.from(entity);
}

// 读取路径使用只读事务优化
@Transactional(readOnly = true)
public List<Market> findActive() {
  return repo.findByStatus(MarketStatus.ACTIVE);
}
```

## 分页

```java
PageRequest page = PageRequest.of(pageNumber, pageSize, Sort.by("createdAt").descending());
Page<MarketEntity> markets = repo.findByStatus(MarketStatus.ACTIVE, page);
```

## 索引和性能

- 为常用过滤器添加索引（status、slug、外键）
- 使用复合索引匹配查询模式
- 避免 `select *`；仅投影需要的列
- 使用 `saveAll` 批量写入

## HikariCP 连接池配置

```
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.validation-timeout=5000
```

## 迁移

- 使用 Flyway 或 Liquibase；生产环境禁止使用 Hibernate auto DDL
- 保持迁移幂等和增量；删除列时要有计划

## 数据访问测试

```java
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestContainersConfig.class)
class MarketRepositoryTest {
  @Autowired MarketRepository repo;

  @Test
  void savesAndFinds() {
    MarketEntity entity = new MarketEntity();
    entity.setName("Test");
    repo.save(entity);
    Optional<MarketEntity> found = repo.findByName("Test");
    assertThat(found).isPresent();
  }
}
```
