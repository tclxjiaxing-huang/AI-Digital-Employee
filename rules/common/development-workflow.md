# 开发工作流程

> 本文件扩展了 [git-workflow.md](./git-workflow.md)，描述 git 操作之前的完整功能开发流程。

功能实施工作流程描述了开发管道：研究、规划、TDD、代码审查，然后提交到 git。

## 功能实施工作流程

0. **研究与复用**（任何新实现前的强制步骤）
   - **首先 GitHub 代码搜索**：在任何新编写内容之前，运行 `gh search repos` 和 `gh search code` 查找现有实现、模板和模式。
   - **其次库文档**：使用主要供应商文档确认 API 行为、包使用情况和版本特定细节，然后再实施。
   - **搜索可适配的实现**：查找解决 80%+ 问题的开源项目，可以 fork、移植或包装。
   - 当满足需求时，优先采用或移植成熟方案，而非编写全新代码。

1. **先规划**
   - 使用 **product-manager** agent 创建实施计划
   - 编码前生成规划文档：PRD、架构、tech_doc、task_list
   - 识别依赖和风险
   - 分解为多个阶段

2. **TDD 方法**
   - 使用 **test-engineer** agent
   - 先写测试（RED）
   - 实现以通过测试（GREEN）
   - 重构（IMPROVE）
   - 验证覆盖率 >= 80%

3. **代码审查**
   - 编写代码后立即使用 **code-reviewer** agent
   - 解决 CRITICAL 和 HIGH 问题
   - 尽可能修复 MEDIUM 问题

4. **提交与推送**
   - 详细的提交信息
   - 遵循 Conventional Commits 格式
   - 详见 [git-workflow.md](./git-workflow.md) 的提交信息格式和 PR 流程

5. **审查前检查**
   - 确保所有自动化检查（CI/CD）通过
   - 解决任何合并冲突
   - 确保分支与目标分支同步
   - 仅在通过这些检查后才请求审查
