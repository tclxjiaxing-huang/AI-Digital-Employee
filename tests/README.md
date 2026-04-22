# Tests Overview

## Available Suites

- `tests/skill-comply/`: 通用 skill/rule/agent 合规性测量工具
- `tests/e2e-agent-comply/`: 针对 E2E 编排、环境检查、结构化结果输出的场景化合规材料

## Typical Commands

```bash
python -m tests.skill_comply.scripts.run skills/e2er/SKILL.md
python -m tests.skill_comply.scripts.run agents/e2e-tester.md
python -m tests.skill_comply.scripts.run skills/using-digital-employee/SKILL.md
```

`tests/e2e-agent-comply/` 目前提供 prompt、fixture 和预期序列，用于驱动 `tests.skill_comply` 的现有 runner。
