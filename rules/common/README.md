# Common Rules 导航

> `rules/common/` 存放跨语言的基础权威规范（含 API 契约）。除非语言规则明确补充差异，否则默认以这里为准。

## 文件定位

| 文件 | 角色 | 说明 |
| ---- | ---- | ---- |
| `coding-style.md` | 权威 | 基础编码风格、命名、错误处理和代码质量标准 |
| `git-workflow.md` | 权威 | 基础提交信息与 PR 规范 |
| `development-workflow.md` | 权威 | 研究、规划、测试、提交前检查的流程规范 |
| `ddd.md` | 权威 | DDD 边界、模块入口出口和协作规则 |
| `database.md` | 权威 | 数据库建模、事务、SQL 与迁移规范 |
| `security.md` | 权威 | 安全检查和安全响应流程 |
| `testing.md` | 权威 | 测试层级、TDD 和覆盖策略 |
| `e2e-testing.md` | 权威 | Web、H5、iOS、Android、小程序、Electron 的跨端 E2E 规范 |
| `e2e-platforms.md` | 权威 | 跨端 E2E 的平台差异与报告要求 |
| `e2e-environment.md` | 权威 | E2E 环境准备、账号、脚本入口与产物目录协议 |
| `patterns.md` | 摘要 | 常见模式速查，不替代 `ddd.md` 等权威文件 |
| `agents.md` | 摘要 | Agent 编排建议，不替代领域规则 |
| `hooks.md` | 摘要 | 工具与流程钩子建议 |
| `performance.md` | 摘要 | 性能与上下文管理建议 |

## 维护原则

- 若一条规范已经在 `common/` 中定义，其他目录只允许引用，不再全文复制。
- `patterns.md`、`agents.md`、`hooks.md` 这类文件负责摘要和使用方式，不承载最终裁决。
- 语言目录只补充语言差异，不重复通用原则正文。
