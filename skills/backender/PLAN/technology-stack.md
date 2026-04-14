# 技术选型规范

> AI 数字员工后端技术栈选型标准

## 何时使用

- 新建后端项目时选择技术栈
- 评估技术方案时
- 制定技术规范时

---

## 技术栈矩阵

| 维度 | Java | Python | Go |
| ---- | ---- | ------ | -- |
| **主要版本** | 由 `rules/java/java.md` 判定（Java 8 / 11 / 17+） | Python 3.11+ | Go 1.21+ |
| **Web 框架** | Spring Boot 2.4.x（Java 8 / 11）或 3.x（Java 17+） | FastAPI 0.109.x | Gin 1.9.x |
| **ORM** | MyBatis-Plus 3.5.7 | SQLAlchemy 2.x | GORM 1.25.x |
| **数据库** | MySQL / OceanBase | PostgreSQL | PostgreSQL |
| **Redis** | Redisson 3.24.3 | redis-py 5.x | go-redis 9.x |
| **消息队列** | TurboMQ 4.2.5 | - | - |
| **服务框架** | DSF 2.5.11 | - | - |

---

## 禁止项

| 技术 | 禁止原因 |
| ---- | -------- |
| Spring Data JPA | 公司禁用，统一使用 MyBatis-Plus |
| StringRedisTemplate | 公司禁用，统一使用 Redisson |
| 跳过 `rules/java/java.md` 直接假定 Java 版本 | 容易加载错误规范和使用错误语法 |
| 在 Java 8 / 11 项目中使用 Java 17+ 特性 | 与遗留版本不兼容 |

---

## 选型决策树

```text
新建后端服务
    │
    ├─ 已有 Java 技术积累 → Java 8 + Spring Boot 2.4.4
    │
    ├─ AI/数据处理场景 → Python 3.11+ + FastAPI
    │
    └─ 高并发/微服务 → Go 1.21+ + Gin
```

---

## 技术栈约束

### Java

- **版本**: 必须先执行 `rules/java/java.md` 判断；遗留项目通常为 Java 8 / 11，新项目优先 Java 17+
- **Spring Boot**: Java 8 / 11 使用 2.4.x，Java 17+ 使用 3.x
- **ORM**: MyBatis-Plus（禁止 JPA）
- **Redis**: Redisson（禁止 StringRedisTemplate）
- **连接池**: Druid 1.2.16
- **补充**: Java 17+ 项目额外参考 `skills/backender/company/java.md`

### Python

- **版本**: Python 3.11+
- **ORM**: SQLAlchemy 2.x（异步）
- **API**: FastAPI
- **数据验证**: Pydantic 2.x

### Go

- **版本**: Go 1.21+
- **ORM**: GORM 1.25.x 或 sqlx
- **Web**: Gin 1.9.x
- **日志**: Zap 1.26.x

---

## 规范参考

- `skills/backender/company/` - 企业补充规范
- `skills/java-backend/SKILL.md` - Java 快速入口
- `skills/python-backend/SKILL.md` - Python 快速入口
- `skills/golang-backend/SKILL.md` - Go 快速入口
