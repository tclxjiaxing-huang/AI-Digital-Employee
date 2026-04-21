---
description: Vue 编码完成后的快速质检
globs: /**/*.{vue}
alwaysApply: false
---

# Vue Hooks

编码完成后，对本次新增或改动的 `.vue`：

1. 对照 **`coding-style.md`**（及项目 `AGENTS.md`）快速检查是否符合规范。
2. 按项目已有命令执行 **lint、类型检查**；有则再跑与改动相关的 **测试**。
