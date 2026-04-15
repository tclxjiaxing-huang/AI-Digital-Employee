# 后端 CI Hooks 验证机制

后端 Java/Python/Go 项目的 CI Hooks 配置，用于自动验证代码质量和规范遵循。

## 何时使用

- 设置后端项目 CI 验证流程
- 配置 pre-commit/pre-push 钩子
- 自动化代码检查和测试

---

## Java Hooks

### Maven 项目

```bash
# .husky/pre-commit
#!/bin/sh
echo "Running Java pre-commit hooks..."

# 格式化代码
mvn google-java-format:format -Dgjf.format-only=true -Dgjf.skip=true

# 运行 checkstyle
mvn checkstyle:check

# 编译验证
mvn compile

# 运行测试
mvn test

echo "Java pre-commit passed!"
```

### Gradle 项目

```bash
# .husky/pre-commit
#!/bin/sh
echo "Running Gradle pre-commit hooks..."

# 格式化代码
./gradlew googleJavaFormat

# 运行 checkstyle
./gradlew checkstyleMain

# 编译验证
./gradlew compileJava

# 运行测试
./gradlew test

echo "Java pre-commit passed!"
```

### checkstyle 配置

```xml
<!-- checkstyle.xml -->
<?xml version="1.0"?>
<!DOCTYPE module PUBLIC
    "-//Checkstyle//DTD Checkstyle Configuration 1.3//EN"
    "https://checkstyle.org/dtds/configuration_1_3.dtd">
<module name="Checker">
    <module name="TreeWalker">
        <module name="NamingConvention"/>
        <module name="RegexpHeader"/>
        <module name="UnusedImports"/>
        <module name="ImportControl"/>
    </module>
</module>
```

---

## Python Hooks

### pre-commit 配置

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-yaml
      - id: check-added-large-files

  - repo: https://github.com/psf/black
    rev: 24.1.0
    hooks:
      - id: black
        language_version: python3.11

  - repo: https://github.com/pycqa/isort
    rev: 5.13.2
    hooks:
      - id: isort

  - repo: https://github.com/pycqa/flake8
    rev: 7.0.0
    hooks:
      - id: flake8
        args: [--max-line-length=120]

  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.8.0
    hooks:
      - id: mypy
        additional_dependencies: [types-all]
```

### 安装

```bash
pip install pre-commit
pre-commit install
pre-commit install --hook-type pre-push
```

---

## Go Hooks

### pre-commit 配置

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/dnephin/pre-commit-golang
    rev: v0.5.1
    hooks:
      - id: go-fmt
      - id: go-vet
      - id: go-mod-tidy
      - id: go-build
      - id: go-test
      - id: golangci-lint
      - id: go-security-audit
```

### golangci-lint 配置

```yaml
# .golangci.yml
run:
  timeout: 5m
  modules-download-mode: readonly

linters:
  enable:
    - errcheck
    - gosimple
    - govet
    - ineffassign
    - staticcheck
    - unused
    - golint

linters-settings:
  errcheck:
    check-type-assertions: true
  govet:
    check-shadowing: true
```

---

## GitHub Actions CI

### Java CI

```yaml
# .github/workflows/java.yml
name: Java CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      
      - name: Cache Maven packages
        uses: actions/cache@v3
        with:
          path: ~/.m2/repository
          key: ${{ runner.os }}-m2-${{ hashFiles('**/pom.xml') }}
      
      - name: Run tests
        run: mvn test
      
      - name: Checkstyle
        run: mvn checkstyle:check
      
      - name: Coverage
        run: mvn jacoco:report
```

### Python CI

```yaml
# .github/workflows/python.yml
name: Python CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      
      - name: Install dependencies
        run: |
          pip install uv
          uv sync
      
      - name: Lint
        run: uv run ruff check .
      
      - name: Type check
        run: uv run mypy .
      
      - name: Test
        run: uv run pytest
```

### Go CI

```yaml
# .github/workflows/go.yml
name: Go CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Go
        uses: actions/setup-go@v5
        with:
          go-version: '1.21'
      
      - name: Lint
        uses: golangci/golangci-lint-action@v4
        with:
          version: latest
      
      - name: Test
        run: go test -v -race -coverprofile=coverage.out ./...
      
      - name: Coverage
        run: go tool cover -func=coverage.out
```

---

## 验证检查清单

| 环节 | 检查项 | 状态 |
|------|--------|------|
| 格式 | 代码格式符合规范 | ⬜ |
| 编译 | 编译通过无错误 | ⬜ |
| 测试 | 单元测试通过 | ⬜ |
| 静态分析 | 无警告 | ⬜ |
| 安全 | 无敏感信息泄露 | ⬜ |
