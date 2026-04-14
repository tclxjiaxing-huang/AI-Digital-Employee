# Cursor Rules 索引

> TypeScript/TSX 项目开发规范索引

## 适用文件

```
applyTo: "**/*.{ts,tsx,js,jsx}"
```

---

## 规则结构

```
.cursor/rules/
├── INDEX.md              # 本文件
├── ddd/
│   ├── structure.md     # 领域结构原则
│   ├── workflow.md      # 研发 Workflow
│   ├── interface.md     # 接口设计规范
│   └── refactor.md      # 大型重构 SOP
└── README.md            # 规则说明
```

---

## 规则概览

### DDD 领域驱动研发

| 规则 | 文件 | 说明 |
|------|------|------|
| 领域结构原则 | `ddd/structure.md` | 目录组织、index.ts 规范 |
| 研发 Workflow | `ddd/workflow.md` | 需求 → ASK → PRD → TDD → 验收 |
| 接口设计规范 | `ddd/interface.md` | 函数签名、JSDoc、错误类型 |
| 大型重构 SOP | `ddd/refactor.md` | 蓝图 → 边界 → 迭代 → 收口 |

---

## 使用指南

### 开发新功能

1. 阅读 `ddd/structure.md` 了解领域组织
2. 阅读 `ddd/workflow.md` 按流水线推进
3. 阅读 `ddd/interface.md` 设计接口

### 大型重构

1. 阅读 `ddd/refactor.md` 了解重构流程
2. 按步骤产出 SPEC
3. 按模块小步推进

### 代码审查

1. 检查 `index.ts` 是否唯一出口
2. 检查 JSDoc 是否完整
3. 检查无绕过 `index.ts` 的引用

---

## 规则引用关系

```
structure.md (领域结构)
       ↓
workflow.md (研发流程)
       ↓
interface.md (接口设计)
       ↓
refactor.md (重构 SOP)
```

---

## 核心原则

1. **领域独立**：外部只能通过 `index.ts` 消费
2. **接口先行**：先设计接口，再实现
3. **TDD 测试**：测试先行，实现后行
4. **文档同步**：代码改动必须同步 SPEC

---

## 禁止事项速查

| 规则 | 禁止项 |
|------|--------|
| structure | 绕过 `index.ts` 直接引用 |
| structure | 直接使用 `@prisma/client` |
| workflow | 无 PRD 开始编码 |
| workflow | 无 TDD 开始实现 |
| interface | 导出无 JSDoc 的接口 |
| refactor | 跳过 SPEC 更新 |
| refactor | 同时在多个核心模块大改 |

---

## 参考

- 项目 `SPEC.md` - 整体架构
- 项目 `rules/` - 后端规范
- 项目 `skills/` - 技术栈 Skills
