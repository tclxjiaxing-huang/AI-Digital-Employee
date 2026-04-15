# Java 开发规范

> 本文件是 Java 项目的**唯一规则入口**。处理任何 Java 任务前，必须先读本文件完成版本判断，再进入 `rules/java8/` 或 `rules/java17/`。

## 目录关系

| 路径 | 定位 | 说明 |
| ---- | ---- | ---- |
| `rules/java/java.md` | 入口 | 本文件：版本检测与加载顺序 |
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
1. rules/company/*.md         ← 公司规范（最高优先）
2. rules/common/*.md          ← 通用规范
3. rules/backend/*.md         ← 后端公共约定
4. rules/java/java.md         ← 本文件（版本检测）
5. rules/java8/*.md           ← Java 8 特定规范（版本检测后）
   或
   rules/java17/*.md          ← Java 17 特定规范（版本检测后）
```

## 版本差异核心规则

| 特性 | Java 8 | Java 17 |
| ---- | ------ | ------- |
| DTO/值对象 | `class` + `final` + getter | `record` |
| 局部变量类型 | 必须显式声明 | 可用 `var` |
| 条件匹配 | `instanceof` + cast | Pattern Matching `instanceof` |
| 密封类 | 不支持 | `sealed class` |
| 文本块 | 字符串拼接 | `"""` Text Blocks |
| Spring Boot | 2.4.x | 3.x |
| 启动类注解 | `@SpringBootApplication` | `@SpringBootApplication` |
| 依赖注入 | `@Autowired` | 推荐构造器注入 |

## 强制禁止事项

无论哪个版本，**绝对禁止**：

| 禁止项 | 原因 |
| ------ | ---- |
| Spring Data JPA | 必须使用 MyBatis-Plus |
| StringRedisTemplate | 必须使用 RedissonClient |
| `catch (Exception e)` 无差别捕获 | 必须捕获具体异常 |
| `Optional` 作为字段类型 | 只用于方法返回值 |
| `@Entity` / JPA 注解 | 必须使用 `@TableName` |
| SQL 拼接字符串 | 必须使用参数化查询 |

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
→ 不要在 Java 17 项目中刻意回避现代特性
```

---

## 快速参考

```text
Java 8 项目 → 看 java8/ 目录
Java 17 项目 → 看 java17/ 目录
不确定版本   → 先 grep pom.xml
```
