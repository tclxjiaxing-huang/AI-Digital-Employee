# 后端 Git Workflow 补充规范

> 提交信息格式、PR 基础流程与提交前通用要求以 `rules/common/git-workflow.md` 为唯一权威。本文件只保留后端分支命名、推荐 scope 和后端专项检查项。

## 分支命名

| 分支类型 | 命名格式 | 示例 |
| -------- | -------- | ---- |
| 功能分支 | `feature-<type>-<short-desc>` | `feature-java-user-service` |
| 修复分支 | `fix-<type>-<issue-id>` | `fix-golang-null-pointer` |
| 发布分支 | `release-<version>` | `release-v1.2.0` |
| 热修复分支 | `hotfix-<issue-id>` | `hotfix-123` |

`<type>` 推荐使用：`java`、`python`、`golang`、`backend`。

## 推荐 Scope（后端限定）

| Scope | 说明 |
| ----- | ---- |
| `java` | Java 相关 |
| `python` | Python 相关 |
| `golang` | Go 相关 |
| `database` | 数据库相关 |
| `api` | API 相关 |
| `security` | 安全相关 |
| `ci` | CI/CD 相关 |
| `backend` | 跨语言后端公共变更 |

### 示例

```text
feat(java): 添加用户注册接口
fix(golang): 修复用户查询空指针异常
refactor(database): 优化用户表索引
```

## 后端专项提交前检查

在满足 `rules/common/git-workflow.md` 的通用要求后，后端变更还应至少补充以下检查：

| 检查项 | Java | Python | Go |
| ---- | ---- | ------ | -- |
| 编译或静态校验通过 | `mvn test` / `gradle test` | `ruff check` / `pytest` | `go test ./...` |
| API 文档已同步 | `index.md` + `interfaces.md` | `index.md` + `interfaces.md` | `index.md` + `interfaces.md` |
| 数据库变更已评估 | 迁移脚本 / 回滚方案 | 迁移脚本 / 回滚方案 | 迁移脚本 / 回滚方案 |
| 安全与依赖检查已完成 | 依赖与鉴权检查 | 依赖与鉴权检查 | 依赖与鉴权检查 |

## 相关文档

- `rules/common/git-workflow.md` - 提交与 PR 基础规范唯一权威
- `rules/common/development-workflow.md` - 开发、测试与提交前检查流程
- `rules/backend/interface-documentation.md` - 后端接口文档先行要求
