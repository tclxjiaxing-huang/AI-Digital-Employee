---
description: React references 入口索引（按任务场景导航到 project-structure、component-patterns、state-management、forms-and-validation）
---

# React References 索引

**定位**：本目录属于 `skills/frontender/references/react/` 的**参考导航层**，用于帮助前端实现时快速判断“应该读哪份参考、遇到哪类问题先看什么”。本目录**不是**硬性规则；硬约束以 `rules/react/`、`rules/common/` 与业务仓库 `AGENTS.md` 为准。

---

## 1. 什么时候先看这个索引

- 需要判断这次任务该读哪一份 React reference
- 需要区分“规则层”和“参考层”分别负责什么
- 需要在遗留 React 项目里快速找到最相关的场景手册

---

## 2. 快速导航

| 当前任务 | 优先阅读 | 作用 | 对应权威规则 |
|------|------|------|------------|
| 调整目录、页面结构、共享目录、模块边界 | [project-structure.md](./project-structure.md) | 帮助判断目录怎么分、历史结构怎么沿用 | `rules/react/patterns.md` |
| 拆组件、设计组件 API、判断是否要沉淀通用组件层 | [component-patterns.md](./component-patterns.md) | 帮助判断组件模式、共享边界、容器/展示拆分 | `rules/react/coding-style.md`、`rules/react/patterns.md` |
| 判断状态放哪、是否该上全局 store、服务端状态怎么处理 | [state-management.md](./state-management.md) | 帮助做状态选型与遗留 store 方案判断 | `rules/react/hooks.md`、`rules/react/patterns.md` |
| 做表单、草稿回填、DTO 映射、字段校验与提交流程 | [forms-and-validation.md](./forms-and-validation.md) | 帮助落地真实表单场景与常见坑规避 | `rules/react/coding-style.md`、`rules/react/security.md`、`rules/react/testing.md` |

---

## 3. 读取顺序建议

### 常见新功能

1. 先看业务仓库 `AGENTS.md`
2. 再看对应 `rules/react/*`
3. 若仍需要场景判断，再按本索引进入对应 reference

### 遗留管理台 / React 17 / Umi / Ant Design 项目

建议优先阅读顺序：

1. [project-structure.md](./project-structure.md)
2. [state-management.md](./state-management.md)
3. [forms-and-validation.md](./forms-and-validation.md)
4. [component-patterns.md](./component-patterns.md)

---

## 4. 使用边界

- references 适合提供**选型判断、场景示例、常见坑、阅读导航**
- references **不适合**充当 code review 的阻塞依据
- 若 references 与 `rules/react/`、业务仓库规范冲突，以后者为准
- 若项目已有稳定写法，优先沿用项目现状，不为“对齐参考”强行迁结构或替换整套方案

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/react/` 或业务方最新书面配置冲突，以**项目侧**为准。