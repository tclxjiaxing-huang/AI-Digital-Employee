# 后端 CI Hooks 验证机制

> 本文件提供后端项目 Hook 与 CI 的 **渐进式落地策略**。示例仅作模板，必须以业务仓库现有工具链、版本和执行成本为准。

## 何时使用

- 设置或收敛后端项目 CI 验证流程
- 配置 pre-commit / pre-push 钩子
- 为新项目建立标准校验，或为老项目渐进补齐自动化验证

## 适用模式

### 1. 新项目标准模式

- 可直接建立完整的 format / lint / build / test / security 验证链路
- 可把较重的校验放到 pre-push 或 CI，把轻量校验放到 pre-commit

### 2. 存量项目收敛模式

- 默认沿用项目已有 Hook、CI 平台和脚本入口
- 优先补齐最能降低风险的验证，不强制一次到位
- 建议顺序：
  1. 编译或启动校验
  2. 相关测试
  3. 轻量 lint / format
  4. 静态安全检查

### 3. 升级迁移模式

- 当项目正在升级语言、框架、依赖或目录结构时，Hook / CI 变更应和迁移任务一起交付
- 不要在普通功能需求里顺手替换整套 CI 方案

## 统一原则

1. **项目现状优先**：已有 Husky、pre-commit、Git hooks、GitLab CI、GitHub Actions、Jenkins 时，优先沿用现状。
2. **命令入口优先**：优先调用仓库已有脚本、Makefile、package script、wrapper，而不是重新拼裸命令。
3. **版本跟随项目**：CI 中的 Java / Python / Go 版本必须与仓库实际版本一致，不得硬编码成插件默认值。
4. **成本分层**：昂贵命令优先放 pre-push 或 CI；pre-commit 只放快速、稳定、低噪音的校验。
5. **不因缺少 Hook 阻塞小修复**：存量项目可先补 CI 或手动验证步骤，再逐步落地本地 Hook。

## 推荐落地顺序

### 最小可用基线

- 具备明确的 Runtime 启动入口，至少能映射出 `doctor / start / smoke / stop`
- 代码能编译、能启动或能通过最小构建命令
- 本次改动相关测试可运行
- 无明显敏感信息泄露

### 收敛基线

- Runtime manifest / 启动说明可被研发与 E2E 直接消费
- format / lint
- 单元测试与相关集成测试
- 依赖或安全扫描
- 文档与契约同步检查

### 新项目完整基线

- pre-commit：格式化、轻量 lint、基础静态检查
- pre-push：相关测试、构建、较重静态分析
- CI：全量测试、覆盖率、依赖扫描、契约校验

## Java 示例（模板）

### Maven 项目

```bash
#!/bin/sh
# 示例：请改成仓库真实命令
mvn -q -DskipTests compile
mvn -q test
```

### Gradle 项目

```bash
#!/bin/sh
# 示例：请改成仓库真实命令
./gradlew compileJava
./gradlew test
```

- 若项目已使用 Spotless、Checkstyle、PMD、ErrorProne、company plugin，以项目现状为准。
- 存量项目若仍在用 JPA、旧 starter 或历史 wrapper，不应因为插件默认栈不同而重建整套 Hook。

## Python 示例（模板）

```yaml
repos:
  - repo: https://github.com/psf/black
    rev: 24.1.0
    hooks:
      - id: black
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.4.0
    hooks:
      - id: ruff
```

- Python 版本应与项目解释器一致；不要默认写成 3.11。
- 存量项目若使用 `pytest + tox`、`nox`、`poetry`、`pipenv`、Django manage.py 或 Flask 自定义脚本，应优先沿用现有入口。

## Go 示例（模板）

```yaml
repos:
  - repo: https://github.com/dnephin/pre-commit-golang
    rev: v0.5.1
    hooks:
      - id: go-fmt
      - id: go-vet
      - id: go-test
```

- Go 版本应与 `go.mod` 保持一致。
- 存量项目若已有 `make lint`、`make test`、`golangci-lint` 配置，优先复用。

## CI 示例（模板）

- GitHub Actions、GitLab CI、Jenkinsfile、Tekton 等均可；本文件不强制 CI 平台
- 使用 `setup-java`、`setup-python`、`setup-go` 时，版本来自仓库真实配置
- 示例 YAML 仅作为占位模板，不是强制落盘内容

## 不允许的做法

- 把插件示例中的语言版本硬编码进所有项目
- 因为老项目没有 Hook，就强制一次性补齐全链路后才能开发
- 在 pre-commit 中放入明显过慢、经常误报或依赖复杂环境的全量命令
- 绕过仓库既有脚本，另起一套无人维护的命令入口

## 验证检查清单

| 环节 | 检查项 | 状态 |
| ---- | ---- | ---- |
| 项目现状 | 已识别仓库现有 Hook / CI / 脚本入口 | ⬜ |
| 版本 | CI 运行时版本与仓库真实版本一致 | ⬜ |
| 成本 | pre-commit 只保留快速稳定命令 | ⬜ |
| 验证 | 本次改动相关测试与构建可运行 | ⬜ |
| 安全 | 无敏感信息泄露，必要时有依赖扫描 | ⬜ |
