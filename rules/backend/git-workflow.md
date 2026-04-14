# 后端 Git Workflow 规范

后端 Java/Python/Go 项目的 Git Workflow 规范。

## 分支命名


| 分支类型  | 命名格式                          | 示例                          |
| ----- | ----------------------------- | --------------------------- |
| 功能分支  | `feature-<type>-<short-desc>` | `feature-java-user-service` |
| 修复分支  | `fix-<type>-<issue-id>`       | `fix-golang-null-pointer`   |
| 发布分支  | `release-<version>`           | `release-v1.2.0`            |
| 热修复分支 | `hotfix-<issue-id>`           | `hotfix-123`                |


`<type>` 可选：`java`、`python`、`golang`、`backend`

## 提交规范

### 格式

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

### Type


| Type       | 说明     | 触发 CI |
| ---------- | ------ | ----- |
| `feat`     | 新功能    | ✅     |
| `fix`      | Bug 修复 | ✅     |
| `docs`     | 文档更新   | ⬜     |
| `refactor` | 重构     | ✅     |
| `perf`     | 性能优化   | ✅     |
| `test`     | 测试     | ✅     |
| `chore`    | 构建/工具  | ⬜     |


### Scope（后端限定）


| Scope      | 说明        |
| ---------- | --------- |
| `java`     | Java 相关   |
| `python`   | Python 相关 |
| `golang`   | Go 相关     |
| `database` | 数据库相关     |
| `api`      | API 相关    |
| `security` | 安全相关      |
| `ci`       | CI/CD 相关  |


### 示例

```
feat(java): 添加用户注册接口

- 新增 POST /api/v1/users 接口
- 添加密码加密存储
- 集成 Redis 验证码

Closes #123
```

```
fix(golang): 修复用户查询空指针异常

- 添加 nil 检查
- 增加单元测试覆盖
```

```
refactor(database): 优化用户表索引

- 添加复合索引 (status, created_at)
- 移除冗余索引
```

## Commit Message 检查

```bash
# 安装 commitlint
npm install -g @commitlint/cli @commitlint/config-conventional

# commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor',
      'perf', 'test', 'chore', 'revert'
    ]],
    'scope-enum': [2, 'always', [
      'java', 'python', 'golang', 'database', 'api',
      'security', 'ci', 'docker', 'backend'
    ]]
  }
};
```

## Pull Request 规范

### PR 标题格式

```
[Type] <简短描述> (#ISSUE)

示例：
[feat] 添加用户认证模块 (#123)
[fix] 修复订单支付bug (#456)
```

### PR 描述模板

```markdown
## 变更内容

<!-- 描述本次变更做了什么 -->

## 变更类型

- [ ] Java 后端
- [ ] Python 后端
- [ ] Go 后端
- [ ] 数据库
- [ ] API

## 测试验证

<!-- 描述如何测试 -->

## 影响的模块

<!-- 列出受影响的模块 -->

## 相关文档

<!-- 链接相关文档 -->
```

## 分支保护规则

```yaml
# .github/protection.yml
branch_protection:
  main:
    required_status_checks:
      strict: true
      contexts:
        - ci/java
        - ci/python
        - ci/golang
    
    required_pull_request_reviews:
      required_approving_review_count: 1
    
    restrictions:
      required_status_checks:
        - maintainers
```

## 后端特定检查

### Pre-merge 检查清单


| 检查项       | Java       | Python     | Go            |
| --------- | ---------- | ---------- | ------------- |
| 编译通过      | ✅          | ✅          | ✅             |
| 单元测试      | ✅          | ✅          | ✅             |
| 覆盖率 > 80% | ✅          | ✅          | ✅             |
| 代码风格      | checkstyle | ruff/black | golangci-lint |
| 安全扫描      | ✅          | ✅          | ✅             |
| 依赖审查      | ✅          | ✅          | ✅             |


### CI Pipeline 示例

```yaml
# .github/workflows/backend-ci.yml
name: Backend CI

on:
  push:
    branches: [main, 'feature/**']
  pull_request:
    types: [opened, synchronize]

jobs:
  java:
    if: contains(join(vars.BACKEND_TYPES), 'java')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '17'
      - name: Build & Test
        run: mvn verify
      - name: Coverage
        run: mvn jacoco:report

  python:
    if: contains(join(vars.BACKEND_TYPES), 'python')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Test
        run: pytest --cov
      - name: Lint
        run: ruff check .

  golang:
    if: contains(join(vars.BACKEND_TYPES), 'golang')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: '1.21'
      - name: Test
        run: go test -race -cover ./...
      - name: Lint
        run: golangci-lint run
```

## 版本发布

```bash
# 1. 创建发布分支
git checkout -b release/v1.2.0

# 2. 更新版本号
# Java: pom.xml, build.gradle
# Python: __version__ in __init__.py
# Go: version constant

# 3. 合并到 main
git checkout main
git merge --no-ff release/v1.2.0

# 4. 打标签
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0
```

