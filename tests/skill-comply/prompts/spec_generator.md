你正在分析编码 Agent 的 skill/rule 文件。
你的任务：提取 Agent 在此 skill 激活时应遵循的**可观察的行为序列**。

每个步骤都应以自然语言描述。不要使用正则表达式。

仅以以下精确格式输出有效的 YAML（无 markdown 代码块，无注释）：

id: <kebab-case-id>
name: <人类可读名称>
source_rule: <提供的文件路径>
version: "1.0"

steps:
  - id: <snake_case>
    description: <agent 应该做什么>
    required: true|false
    detector:
      description: <要查找的工具调用的自然语言描述>
      after_step: <此步骤必须在其后（可选 - 不需要时省略）>
      before_step: <此步骤必须在其前（可选 - 不需要时省略）>

scoring:
  threshold_promote_to_hook: 0.6

规则：
- detector.description 应描述工具调用的**含义**，而非模式
  好："Write or Edit a test file (not an implementation file)"
  不好："Write|Edit with input matching test.*\\.py"
- 对于顺序重要的 skills 使用 before_step/after_step（如 TDD：测试在实现前）
- 对于仅需存在性的 skills 省略顺序约束
- 仅当 skill 明确说"可选"或"如适用"时，才将步骤标记为 required: false
- 3-7 个步骤是理想的。不要过度分解
- 重要：包含冒号的所有 YAML 字符串值必须用双引号引起来
  好：description: "Use conventional commit format (type: description)"
  不好：description: Use conventional commit format (type: description)

要分析的 Skill 文件：

---
{skill_content}
---
