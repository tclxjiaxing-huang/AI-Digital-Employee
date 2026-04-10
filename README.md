---

## 项目结构介绍

```
AI-Digital-Employee/
|-- .claude-plugin/   # 插件与应用商店清单
|   |-- plugin.json         # 插件元数据与组件路径
|   |-- marketplace.json    # 用于 /plugin marketplace add 的自托管应用商店目录
|
|-- agents/           # 6 个专用子智能体，用于任务委派
|   |-- product-manager.md             # 产品经理
|   |-- frontend-engineer.md           # 前端开发
|   |-- backend-engineer.md            # 后端开发
|   |-- test-engineer.md               # 测试开发
|   |-- e2e-tester.md                  # 端到端测试
|   |-- code-reviewer.md               # 代码质量与安全审查
|
|-- skills/           # 工作流定义与领域知识库
|   |-- producter/           # 产品经理技能
|   |-- frontender/          # 前端开发工程师技能
|   |-- backender/           # 后端开发工程师技能
|   |-- tester/              # 测试工程师技能
|   |-- e2er/                # 端到端测试技能
|   |-- codereviewer/        # 代码审查技能
|
|-- commands/         # 传统斜杠命令兼容层；优先使用 skills/
|   |-- product.md            # /product  - 测试驱动开发
|   |-- frontend.md           # /frontend - 实现前端开发
|   |-- backend.md            # /backend - 实现后端开发
|
|-- rules/            # 必须遵守的规范
|   |-- README.md               # 结构概览与安装指南
|   |-- common/                 # 与语言无关的通用原则
|   |   |-- performance.md      # 模型选型、上下文管理
|   |   |-- patterns.md         # 项目架构
|   |   |-- security.md         # 强制安全检查
|   |-- typescript/             # TypeScript/JavaScript 专属规范
|   |-- python/                 # Python 专属规范
|   |-- golang/                 # Go 专属规范
|   |-- vue/                    # vue 专属规范（新增）
|   |-- react/                  # react 专属规范（新增）
|   |-- mini-program/           # mini-program 专属规范（新增）
|   |-- android/                # android 专属规范（新增）
|   |-- ios/                    # ios 专属规范（新增）
|   |-- electron/               # electron 专属规范（新增）
|
|-- tests/                  # 测试套件
|
|-- examples/               # 配置与会话示例
|   |-- CLAUDE.md                   # 项目级配置示例
|   |-- user-CLAUDE.md              # 用户级配置示例
|   |-- saas-nextjs-CLAUDE.md       # 真实 SaaS 项目（Next.js + Supabase + Stripe）
|   |-- go-microservice-CLAUDE.md   # 真实 Go 微服务（gRPC + PostgreSQL）
|   |-- django-api-CLAUDE.md        # 真实 Django REST API（DRF + Celery）
|   |-- laravel-api-CLAUDE.md       # 真实 Laravel API（PostgreSQL + Redis）（新增）
|   |-- rust-api-CLAUDE.md          # 真实 Rust API（Axum + SQLx + PostgreSQL）（新增）
|
|-- README.md         # 项目介绍、使用指南与配置指南
|

```

