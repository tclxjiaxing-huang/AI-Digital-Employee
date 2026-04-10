# Spring Boot Security

Spring Security 最佳实践，用于 Java Spring Boot 服务中的身份验证/授权、验证、CSRF、密钥、响应头、限流和依赖安全。

## 何时使用

- 添加身份验证（JWT、OAuth2、session-based）
- 实现授权（@PreAuthorize、基于角色的访问）
- 验证用户输入
- 配置 CORS、CSRF 或安全头
- 管理密钥（Vault、环境变量）
- 添加限流或暴力破解防护
- 扫描依赖 CVE

## 身份验证

```java
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
      FilterChain chain) throws ServletException, IOException {
    String header = request.getHeader(HttpHeaders.AUTHORIZATION);
    if (header != null && header.startsWith("Bearer ")) {
      String token = header.substring(7);
      Authentication auth = jwtService.authenticate(token);
      SecurityContextHolder.getContext().setAuthentication(auth);
    }
    chain.doFilter(request, response);
  }
}
```

## 授权

```java
@PreAuthorize("hasRole('ADMIN')")
@GetMapping("/users")
public List<UserDto> listUsers() {
  return userService.findAll();
}
```

## SQL 注入防护

```java
// GOOD: 参数化查询
@Query(value = "SELECT * FROM users WHERE name = :name", nativeQuery = true)
List<User> findByName(@Param("name") String name);
```

## 密码加密

```java
@Bean
public PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder(12);
}
```

## 密钥管理

```yaml
# GOOD: 环境变量占位符
spring:
  datasource:
    password: ${DB_PASSWORD}
```

## 限流

```java
@Component
public class RateLimitFilter extends OncePerRequestFilter {
  private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
      FilterChain chain) throws ServletException, IOException {
    String clientIp = request.getRemoteAddr();
    Bucket bucket = buckets.computeIfAbsent(clientIp, k -> createBucket());

    if (bucket.tryConsume(1)) {
      chain.doFilter(request, response);
    } else {
      response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
    }
  }
}
```

## 发布前检查清单

- [ ] Auth tokens 验证正确且过期正确
- [ ] 每个敏感路径有授权守卫
- [ ] 所有输入验证和清理
- [ ] 无字符串拼接 SQL
- [ ] CSRF 配置正确
- [ ] 密钥外部化，未提交
- [ ] 安全头配置
- [ ] API 限流
- [ ] 依赖扫描并更新
- [ ] 日志无敏感数据
