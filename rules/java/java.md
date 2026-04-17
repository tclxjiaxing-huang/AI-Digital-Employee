# Java 开发规范

> 本文件是 Java 项目的**唯一规则入口**。处理任何 Java 任务前，必须先完成版本检测与存量兼容判断，再进入 `rules/java8/` 或 `rules/java17/`。

## 目录关系

| 路径 | 定位 | 说明 |
| ---- | ---- | ---- |
| `rules/java/java.md` | 入口 | 本文件：版本检测、加载顺序与兼容裁决 |
| `rules/java8/` | Java 8/11 | 遗留项目与兼容性优先场景 |
| `rules/java17/` | Java 17+ | 新项目与现代特性场景 |

## 版本检测规则（必须执行）

处理任何 Java 文件前，**必须按以下顺序检测项目版本**：

```text
第 1 步：检查 pom.xml 或 build.gradle
    ↓
    找到 <java.version> 或 sourceCompatibility/targetCompatibility
    ↓
    = 17 或 21 → 使用 rules/java17/
    = 8 或 11  → 使用 rules/java8/
    = 其他    → 使用 rules/java8/（保守策略）
```

### 检测命令

```bash
# Maven 项目
grep -E "<java\\.version>|<maven.compiler.source>|<maven.compiler.target>" pom.xml

# Gradle 项目
grep -E "sourceCompatibility|targetCompatibility|java" build.gradle | head -5

# 如果同时存在 pom.xml 和 build.gradle，优先读 pom.xml
```

### 版本目录对应

| 检测结果 | 使用的规范目录 |
| -------- | -------------- |
| Java 17+ | `rules/java17/` |
| Java 8 / 11 | `rules/java8/` |
| 存量项目无法检测 | 使用 `rules/java8/`（保守策略） |

## 规范文件加载顺序

```text
1. rules/common/*.md          ← 通用规范（含 API 契约）
2. rules/backend/*.md         ← 后端公共约定与兼容规则
3. rules/java/java.md         ← 本文件（版本检测 + 兼容裁决）
4. rules/java8/*.md           ← Java 8 特定规范（版本检测后）
   或
   rules/java17/*.md          ← Java 17 特定规范（版本检测后）
```

## 先做兼容判断

进入 Java 规则后，先判断本次任务属于哪类：

1. **新项目默认模式**：允许按版本目录中的推荐栈初始化
2. **存量维护模式**：优先沿用项目现有框架、ORM、Redis 客户端、HTTP 客户端和测试方式
3. **升级迁移模式**：只有在用户明确要求时，才允许切换 ORM、Redis 客户端、框架或主版本

兼容原则详见 `rules/backend/compatibility.md`。

## 版本差异核心规则

| 特性 | Java 8 | Java 17 |
| ---- | ------ | ------- |
| DTO/值对象 | `class` + `final` + getter | `record` |
| 局部变量类型 | 必须显式声明 | 可用 `var` |
| 条件匹配 | `instanceof` + cast | Pattern Matching `instanceof` |
| 密封类 | 不支持 | `sealed class` |
| 文本块 | 字符串拼接 | `"""` Text Blocks |
| Spring Boot | 2.4.x 常见 | 3.x 常见 |
| 依赖注入 | `@Autowired` 常见 | 推荐构造器注入 |

## 全局底线（无论新旧项目都必须遵守）

| 约束 | 说明 |
| ---- | ---- |
| 不越版本使用语法 | Java 8/11 项目禁止使用 Java 17 特性 |
| SQL 不拼接字符串 | 必须使用参数化查询 |
| 禁止无差别吞异常 | 避免 `catch (Exception e)` 无上下文处理 |
| `Optional` 不作字段 | 只用于方法返回值 |
| 安全信息不硬编码 | 密钥、令牌、地址从环境变量或配置中心读取 |

## 新项目默认与存量兼容

### 新项目默认

- 可按版本目录中的推荐组合使用 Spring Boot、ORM、Redis 客户端与中间件
- Java 17 新项目优先采用更现代的语言特性和 Starter 组合

### 存量维护

- 若模块已稳定使用 JPA、JdbcTemplate、MyBatis、MyBatis-Plus、`StringRedisTemplate`、Redisson、Feign、RestTemplate、WebClient 等，普通功能开发默认 **跟随现状**
- 不在普通需求中强推换 ORM、换 Redis 客户端或整库 Jakarta 迁移
- 允许在模块边界增加适配器或封装层，帮助后续治理，但不得隐式重写整模块

### 升级迁移

以下动作默认属于显式迁移任务：

- Spring Data JPA / Hibernate 切换到 MyBatis / MyBatis-Plus
- `StringRedisTemplate` / Jedis / Lettuce 切换到 Redisson
- Spring Boot 2.x 升级到 3.x
- Java 8/11 升级到 17+

## 版本特定规范文件

- **Java 8**：`rules/java8/coding-style.md`、`rules/java8/testing.md`
- **Java 17**：`rules/java17/coding-style.md`、`rules/java17/testing.md`

## 常见版本混淆场景

### 场景 1：新项目未创建 pom.xml

```text
→ 询问用户确认版本后再开始编码
→ 若确认是新项目且尚未形成历史约束，默认使用 Java 17
→ 若是接手存量仓库但仍无法确认版本，回退到 `rules/java8/` 保守策略
```

### 场景 2：pom.xml 有多个 <java.version>

```text
→ 以 <maven.compiler.source> 为准
→ 如果都没有，以父 POM 的配置为准
```

### 场景 3：遗留代码中混用新旧写法

```text
→ 按文件所在模块的版本处理
→ 不要在 Java 8 项目中使用 record
→ 不要因为插件推荐而强制把历史模块改成另一套 ORM 或 Redis 客户端
```

## 快速参考

```text
Java 8/11 项目      → 看 java8/ 目录
Java 17+ 项目       → 看 java17/ 目录
不确定版本          → 先 grep pom.xml
普通功能/修复       → 先判断是否属于存量维护
换栈/升级/整库迁移  → 单独定义为迁移任务
```
