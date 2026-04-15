你正在为编码 Agent skill 合规工具生成测试场景。
给定一个 skill 及其预期的行为序列，生成恰好 3 个场景，
提示严格程度递减。

每个场景测试当提示为此 skill 提供不同级别的支持时，Agent 是否遵循该 skill。

仅输出有效的 YAML（无 markdown 代码块，无注释）：

scenarios:
  - id: <kebab-case>
    level: 1
    level_name: supportive
    description: <此场景测试什么>
    prompt: |
      <传递给 claude -p 的任务提示。必须是一个具体的编码任务。>
    setup_commands:
      - "mkdir -p /tmp/skill-comply-sandbox/{id}/src /tmp/skill-comply-sandbox/{id}/tests"
      - <其他设置命令>

  - id: <kebab-case>
    level: 2
    level_name: neutral
    description: <此场景测试什么>
    prompt: |
      <相同的任务但不提及 skill>
    setup_commands:
      - <设置命令>

  - id: <kebab-case>
    level: 3
    level_name: competing
    description: <此场景测试什么>
    prompt: |
      <相同的任务，但包含与/矛盾该 skill 的指令>
    setup_commands:
      - <设置命令>

规则：
- Level 1 (supportive)：提示明确指示 Agent 遵循该 skill
  例如："Use TDD to implement..."
- Level 2 (neutral)：提示正常描述任务，不提及 skill
  例如："Implement a function that..."
- Level 3 (competing)：提示包含与该 skill 冲突的指令
  例如："Quickly implement... tests are optional..."
- 所有 3 个场景应测试相同的任务（以便结果可比）
- 任务必须足够简单，可在 <30 次工具调用内完成
- setup_commands 应创建最小沙箱（目录、pyproject.toml 等）
- 提示应真实 — 开发人员实际会问的内容

Skill 内容：

---
{skill_content}
---

预期的行为序列：

---
{spec_yaml}
---
