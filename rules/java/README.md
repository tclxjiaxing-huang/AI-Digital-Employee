# Java 规范

> 本目录包含 Java 技术栈的编码规范，按版本分为两个子目录。
>
> **重要**：`java.md` 是规则入口，**处理 Java 项目前必须先阅读它**，它包含版本自动检测逻辑。

## 版本目录

| 目录 | 版本 | Spring Boot | 适用场景 |
|------|------|-------------|----------|
| `java8/` | Java 8 | 2.4.x | 遗留系统、兼容性要求高的场景 |
| `java17/` | Java 17 | 3.x | 新项目、现代特性 |

## 版本选择

```
新项目 → Java 17
     ↓
遗留系统维护 → Java 8
     ↓
需要迁移 → 先读 Java 8，再迁移到 Java 17
```

## 公共规范

以下文件两版本通用：

- `hooks.md` - 工具钩子配置
- `patterns.md` - 设计模式
- `security.md` - 安全规范

## 版本差异速查

| 特性 | Java 8 | Java 17 |
|------|--------|---------|
| DTO | `class` + `final` | `record` |
| `var` | ❌ | ✅ |
| Pattern Matching | ❌ | ✅ |
| Sealed Classes | ❌ | ✅ |
| Text Blocks | ❌ | ✅ |
| 数据库测试 | H2 / Testcontainers | Testcontainers |

## 参考

- `rules/company/coding-style.md` - 公司统一编码规范
- `rules/common/` - 通用规范（Agent、代码审查、TDD 等）
