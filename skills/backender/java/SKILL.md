# Java 后端开发 Skill

> AI 数字员工 - Java 后端服务开发工作流（版本路由入口）

## 适用范围

本 Skill 是 Java 后端的 **版本路由入口**；在读取本文件前，必须已完成 `rules/java/java.md` 的版本检测。

- **Java 8 / 11**：读取 `skills/backender/java/java8/SKILL.md`
- **Java 17+**：读取 `skills/backender/java/java17/SKILL.md`

本文件不包含任何版本特定代码示例，避免对 Java 8 / Java 17 产生错误暗示。

在读取本入口后，仍需先判断当前任务属于 **新项目默认**、**存量维护** 还是 **升级迁移**。版本路由只解决语法与主框架边界，不代表必须对存量项目做技术栈替换。

## 版本路由

```text
rules/java/java.md（版本检测）
    ↓
┌───────────────────────┐
│ Java 8 / 11           │ → rules/java8/*
│                       │ → skills/backender/java/java8/SKILL.md
├───────────────────────┤
│ Java 17+              │ → rules/java17/*
│                       │ → skills/backender/java/java17/SKILL.md
└───────────────────────┘
    ↓
共享补充材料（按需加载）：
  - skills/backender/java/project-structure.md      — 项目结构
  - skills/backender/java/database.md               — Java 关系型数据库设计
  - skills/backender/java/alerting.md               — 监控告警
  - skills/backender/java/middleware.md             — 中间件总览
  - skills/backender/java/middleware/*.md           — 各中间件详细接入
  - skills/backender/java/springboot/               — Spring Boot 专项
```

## 共享材料说明

以下文件与 Java 版本无关，在 Java 8 和 Java 17 工作流中均可按需加载：

| 文件                     | 说明                                                      |
| ------------------------ | --------------------------------------------------------- |
| `project-structure.md`   | Java 项目目录结构 + DDD 模块化                            |
| `database.md`            | Java 关系型数据库设计（MySQL / OceanBase / TiDB）         |
| `alerting.md`            | 基于 Spring Boot + Micrometer 的监控告警                  |
| `middleware.md`          | 公司内部中间件总览（DAL / DSF / TurboMQ / Redisson / ES） |
| `middleware/*.md`        | 各中间件详细接入文档                                      |
| `springboot/SKILL.md`    | Spring Boot 架构模式与 API 设计                           |
| `springboot/security.md` | Spring Security 安全规范                                  |
| `springboot/tdd.md`      | Spring Boot 测试驱动开发                                  |
