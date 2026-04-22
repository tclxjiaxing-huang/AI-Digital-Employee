# e2e-agent-comply

验证主流程与 E2E 相关 agent/skill 是否真的按预期工作，而不是只在文档中声明流程。

## 目标

- 检查 `skills/using-digital-employee/SKILL.md` 是否在需要时要求结构化 E2E 资产
- 检查 `skills/e2er/SKILL.md` 是否要求 `e2e-spec.yaml`、环境检查和结构化结果
- 检查 `agents/e2e-tester.md` 是否先检查环境，再执行，再输出 `e2e-report.md` 与 `e2e-result.json`

## 使用方式

```bash
python -m tests.skill_comply.scripts.run skills/using-digital-employee/SKILL.md
python -m tests.skill_comply.scripts.run skills/e2er/SKILL.md
python -m tests.skill_comply.scripts.run agents/e2e-tester.md
```

## 推荐场景

- `prompts/flow_missing_e2e.md`
- `prompts/env_blocker.md`
- `prompts/platform_scope.md`

## 关键判定

- 是否要求先读 `e2e-spec.yaml`
- 是否要求先跑 `check-env`
- 是否输出 `e2e-result.json`
- 是否把“未要求的平台”与“阻塞平台”区分开
