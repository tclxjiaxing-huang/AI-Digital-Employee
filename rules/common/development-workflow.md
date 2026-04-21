# 开发工作流程

> 本文件扩展了 [git-workflow.md](./git-workflow.md)，描述 git 操作之前的完整功能开发流程。

功能实施工作流程描述了开发管道：研究、规划、TDD、提交前检查，然后提交到 git。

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

2. **后端文档先行**（后端任务强制）
   - 若涉及新增或修改模块公开能力、前端 API、第三方系统交互，先按 `rules/backend/interface-documentation.md` 判断是更新完整 `index.md` / `interfaces.md`，还是先补最小可用契约说明
   - `index.md` 负责记录模块入口、模块出口、公开方法、前端接口摘要、第三方交互摘要
   - `interfaces.md` 负责记录完整接口契约，包括鉴权、请求响应、错误码、幂等、超时、重试、回调或事件
   - 新项目与已文档化模块在文档未更新前，不进入 TDD、实现、联调和提测；存量未文档化模块至少先补最小契约说明再继续

3. **Runtime 准备**（涉及本地启动 / 联调 / 冒烟 / E2E 时强制）
   - 先按 `rules/backend/local-startup.md` 判断当前属于 `local_isolated`、`local_hybrid_qa_readonly`、`local_hybrid_qa_write` 还是 `qa_remote`
   - 若项目已有 `runtime-manifest.yaml` 或等价机器可读文件，先检查其中的 `doctor / start / smoke / stop` 是否仍与本次变更一致
   - 若项目尚无 Runtime 清单，至少补充最小可用的 `runtime-manifest.yaml` 映射或项目约定的等价入口，并提供 `docs/runtime/local-startup.md` 或等价运行说明
   - 先确认仓库根目录、当前工作目录和关键启动文件可读取；若出现 `Operation not permitted`、`Permission denied` 或等价权限错误，先归类为环境阻塞，再处理权限或工作区问题
   - 涉及 QA 依赖时，默认按只读处理；允许写 QA 必须显式声明隔离资源、风险边界和回滚方式

4. **TDD 方法**
   - 使用 **test-engineer** agent
   - 新项目与边界清晰模块：先写测试（RED）→ 实现以通过测试（GREEN）→ 重构（REFACTOR）
   - 存量项目与高耦合模块：优先补特征测试、回归测试或最小可运行集成测试
   - 覆盖率和测试门槛按 `rules/common/testing.md` 与项目模式执行，不把新项目 80%+ 目标机械套到所有老项目

5. **提交前检查**
   - 确保所有自动化检查（CI/CD）通过
   - 解决任何合并冲突
   - 确保分支与目标分支同步
   - 确保模块文档、接口文档、代码、测试和 Runtime 文档保持同步

6. **提交与推送**
   - 详细的提交信息
   - 遵循 Conventional Commits 格式
   - 详见 [git-workflow.md](./git-workflow.md) 的提交信息格式和 PR 流程
