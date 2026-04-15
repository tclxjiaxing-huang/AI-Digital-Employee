# Java 安全

> 本文件继承 [common/security.md](../common/security.md)，包含 Java 特定内容。

## 密钥管理

- 永远不要在源代码中硬编码 API 密钥、令牌或凭据
- 使用环境变量：`System.getenv("API_KEY")`
- 在生产环境中使用密钥管理器（Vault、AWS Secrets Manager）
- 将包含密钥的本地配置文件放入 `.gitignore`

```java
// 错误
private static final String API_KEY = "sk-abc123...";

// 正确 — 环境变量
String apiKey = System.getenv("PAYMENT_API_KEY");
Objects.requireNonNull(apiKey, "PAYMENT_API_KEY 必须设置");
```

## SQL 注入防护

- 始终使用参数化查询 — 永远不要将用户输入拼接到 SQL 中
- 使用 `PreparedStatement` 或框架的参数化查询 API

```java
// 错误 — 通过字符串拼接的 SQL 注入
Statement stmt = conn.createStatement();
String sql = "SELECT * FROM orders WHERE name = '" + name + "'";
stmt.executeQuery(sql);

// 正确 — 使用参数化查询的 PreparedStatement
PreparedStatement ps = conn.prepareStatement("SELECT * FROM orders WHERE name = ?");
ps.setString(1, name);
```

## 输入校验

- 在处理前在系统边界校验所有用户输入
- 使用 Bean Validation（`@NotNull`、`@NotBlank`、`@Size`）在 DTO 上进行校验

## 认证和授权

- 永远不要实现自定义身份验证加密 — 使用成熟的库
- 使用 bcrypt 或 Argon2 存储密码，绝不 MD5/SHA1
- 在服务边界强制执行授权检查

## 依赖安全

- 运行 `mvn dependency:tree` 或 `./gradlew dependencies` 审计传递依赖
- 使用 OWASP Dependency-Check 或 Snyk 扫描已知 CVE

## 错误消息

- 永远不要在 API 响应中暴露堆栈跟踪、内部路径或 SQL 错误
- 服务器端记录详细错误；向客户端返回通用消息
