# Java 规范导航

> `rules/java/java.md` 是 Java 项目的唯一入口。处理任何 Java 任务前，必须先读它完成版本判断，再进入对应的版本目录。

## 实际目录关系

| 路径 | 定位 | 说明 |
| ---- | ---- | ---- |
| `rules/java/java.md` | 入口 | Java 版本检测和加载顺序 |
| `rules/java/README.md` | 导航 | 当前文件，说明真实目录关系 |
| `rules/java8/` | Java 8/11 | 遗留项目与兼容性优先场景 |
| `rules/java17/` | Java 17+ | 新项目与现代特性场景 |

## 推荐顺序

```text
先读 rules/java/java.md
     ↓
判定项目版本
     ↓
进入 rules/java8/ 或 rules/java17/
     ↓
按需补充 rules/common/ 与 rules/company/
```

## 版本速查

| 特性 | Java 8 / 11 | Java 17+ |
| ---- | ----------- | -------- |
| Spring Boot | 2.4.x | 3.x |
| DTO | `class` + `final` | `record` |
| `var` | ❌ | ✅ |
| Pattern Matching | ❌ | ✅ |
| Text Blocks | ❌ | ✅ |

## 参考

- `rules/common/README.md` - 通用规则导航
- `rules/company/coding-style.md` - 公司差异补充
