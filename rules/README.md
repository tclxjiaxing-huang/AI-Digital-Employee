# Rules 导航

> `rules/` 是仓库中的唯一权威规范层。`agents/`、`commands/` 和 `skills/` 只能引用或摘要这里的规则，不能重复定义同一条最终规范。

## 加载顺序

1. `rules/common/`：跨语言的基础权威规则（含 API 契约）。
2. `rules/backend/`：后端公共补充规则。
3. 语言入口目录：如 Java 使用 `rules/java/java.md`。
4. 版本或语言细分目录：如 `rules/java8/`、`rules/java17/`、`rules/python/`、`rules/golang/`。

## 目录说明

| 目录 | 定位 | 说明 |
| ---- | ---- | ---- |
| `common/` | 基础权威规则 | 编码风格、API 契约、DDD、数据库、安全、测试、Git、开发流程 |
| `backend/` | 后端补充规则 | 后端文档、兼容策略、出站集成、Runtime、本地启动、Git 补充、hooks |
| `java/` | Java 入口 | 版本检测和 Java 规则加载顺序 |
| `java8/` | Java 8/11 规则 | 遗留 Java 项目规范 |
| `java17/` | Java 17+ 规则 | 现代 Java 项目规范 |
| `python/` | Python 规则 | Python 专属规范 |
| `golang/` | Go 规则 | Go 专属规范 |
| `react/` `vue/` `typescript/` | 前端规则 | 对应技术栈专属规范 |
| `electron/` `ios/` `mini-program/` | 端侧规则 | 平台专属规范 |

## 当前权威文件

- `common/coding-style.md`：基础编码规范唯一权威。
- `common/git-workflow.md`：提交与 PR 的基础规范唯一权威。
- `common/development-workflow.md`：开发流程唯一权威。
- `common/ddd.md`：DDD 和模块边界唯一权威。
- `backend/compatibility.md`：后端新项目 / 存量维护 / 升级迁移裁决唯一权威。
- `backend/interface-documentation.md`：后端模块文档与接口文档唯一权威。
- `backend/outbound-integration.md`：后端出站集成治理唯一权威。
- `backend/local-startup.md`：后端本地启动、Runtime 模式与 E2E 启动契约唯一权威。
- `common/api.md`：API 契约和响应格式唯一权威。
- `common/testing.md`：测试分层、TDD 与覆盖策略唯一权威。
- `common/e2e-testing.md`：跨端 E2E 测试范围、执行与报告规范唯一权威。
- `common/e2e-platforms.md`：跨端 E2E 平台差异与报告字段唯一权威。
- `common/e2e-environment.md`：跨端 E2E 环境准备、账号、脚本入口与产物目录唯一权威。
- `typescript/coding-style.md`：`.ts` / `.tsx` 语言与类型系统基线唯一权威；`typescript/patterns.md`、`security.md`、`testing.md`、`hooks.md` 为同目录补充（React/Vue 组件专项仍以 `react/`、`vue/` 为准）。

## 使用原则

- 规则正文只保留在权威文件中。
- 领域索引和技能文档只保留摘要、示例和跳转。
- 发现路径漂移、空入口或重复定义时，优先修复权威层和导航层。
