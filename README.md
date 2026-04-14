# AI-Digital-Employee

> AI 数字员工的 agent、rules、skills 与测试资产仓库。

## 快速导航

| 目录 | 作用 | 推荐入口 |
| ---- | ---- | -------- |
| `agents/` | 角色型 agent 定义 | 按角色打开对应文件 |
| `commands/` | 兼容斜杠命令入口 | 仅作轻量入口，不承载最终规则 |
| `rules/` | 唯一权威规范层 | `rules/README.md` |
| `skills/` | 工作流、模板与样例补充 | `skills/backender/INDEX.md` 等领域索引 |
| `tests/` | 规则与 skill 的验证资产 | `tests/README.md` |

## 当前目录结构快照

```text
AI-Digital-Employee/
├── agents/
├── commands/
├── rules/
│   ├── README.md
│   ├── common/
│   ├── company/
│   ├── backend/
│   ├── java/
│   ├── java8/
│   ├── java17/
│   ├── python/
│   ├── golang/
│   ├── react/
│   ├── vue/
│   ├── mini-program/
│   ├── electron/
│   ├── ios/
│   └── typescript/
├── skills/
│   ├── backender/
│   ├── codereviewer/
│   ├── e2er/
│   ├── frontender/
│   ├── producter/
│   ├── golang-backend/
│   ├── golang-patterns/
│   ├── golang-testing/
│   ├── java-backend/
│   ├── java-coding-standards/
│   ├── python-backend/
│   ├── python-patterns/
│   └── python-testing/
├── tests/
└── README.md
```

## 建议阅读顺序

1. 先读 `rules/README.md`，明确规则分层和加载顺序。
2. 再读对应领域或语言入口，例如后端使用 `skills/backender/INDEX.md`。
3. 具体任务再进入 `agents/`、`commands/`、`skills/` 的局部说明。

## 维护原则

- `rules/` 负责最终裁决，不在 `agents/`、`commands/`、`skills/` 重复写整份规则正文。
- `README.md` 与 `INDEX.md` 只做导航、摘要和跳转，避免写成第二份规范。
- 目录变动时，优先同步更新导航文件，避免入口失效。
