# 公司统一编码补充规范

> 基础编码规范以 `rules/common/coding-style.md` 为唯一权威。本文件只保留公司项目的差异化约束，不重复通用正文。

## 使用方式

1. 先读取 `rules/common/coding-style.md`。
2. 若本文件对某个技术栈给出更具体的限制，则以本文件的差异化约束为准。
3. 语言专属细节再进入 `rules/java/`、`rules/python/`、`rules/golang/`。

## 公司技术栈约束

| 技术栈 | 版本要求 | ORM | Redis | 禁止 |
| ------ | -------- | --- | ----- | ---- |
| Java 8 / 11 | 遗留项目 | MyBatis-Plus | Redisson | JPA, StringRedisTemplate |
| Java 17+ | 新项目或现代化项目 | MyBatis-Plus | Redisson | JPA, StringRedisTemplate |
| Python | 3.11+ | SQLAlchemy 2.x | redis-py | 无明确业务前不默认切入 Django |
| Go | 1.21+ | GORM / sqlx | go-redis | - |

## 公司差异化要求

- Java 版本必须先经过 `rules/java/java.md` 判定，不允许跳过版本检测直接假设 Java 8 或 Java 17。
- Java 项目统一使用 MyBatis-Plus 和 Redisson，不允许切回 JPA 或 StringRedisTemplate。
- Python 后端默认以 FastAPI + SQLAlchemy 为首选组合；如需使用 Django，应先确认项目现状或明确业务约束。
- Go 后端默认遵循小接口、显式错误处理和 `context.Context` 贯穿 IO 的要求。
- 敏感信息、凭证和密钥不得进入代码库、日志和示例文件。

## 相关文档

- `rules/common/coding-style.md` - 基础编码规范唯一权威
- `rules/java/java.md` - Java 版本规则入口
- `rules/python/README.md` - Python 规范导航
- `rules/golang/README.md` - Go 规范导航
