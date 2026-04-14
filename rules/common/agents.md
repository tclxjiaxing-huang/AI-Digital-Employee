# Agent 编排

> 本文件定义了可用的 Agent 及其使用场景。

## 可用 Agent

| Agent | 用途 | 使用时机 |
|-------|------|---------|
| product-manager | 规划与需求拆解 | 复杂功能、重构、架构梳理 |
| backend-engineer | 后端实现 | API、服务、数据库、集成逻辑 |
| frontend-engineer | 前端实现 | 页面、交互、前端状态管理 |
| test-engineer | 测试设计与 TDD | 新功能、bug 修复、测试补齐 |
| code-reviewer | 代码审查 | 编写代码后 |
| e2e-tester | 端到端测试 | 关键用户流程 |

## 主动使用 Agent

无需用户提示即可使用：

1. 复杂功能请求 -> 使用 **product-manager** agent
2. 代码刚编写/修改完成 -> 使用 **code-reviewer** agent
3. Bug 修复或新功能 -> 使用 **test-engineer** agent
4. 架构决策 -> 使用 **product-manager** agent

## 并行任务执行

独立操作时**始终**使用并行 Task 执行：

```markdown
# 好：并行执行
同时启动 3 个 Agent：
1. Agent 1：安全分析认证模块
2. Agent 2：性能审查缓存系统
3. Agent 3：工具类的类型检查

# 差：不必要时串行
先 Agent 1，再 Agent 2，再 Agent 3
```

## 多视角分析

对于复杂问题，使用分角色 sub-agent：
- 事实审查员
- 资深工程师
- 安全专家
- 一致性审查员
- 冗余检查员
