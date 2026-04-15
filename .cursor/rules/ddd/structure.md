# DDD 领域结构原则

> 所有业务需求开发必须遵循的领域划分和目录组织规范

## 何时使用

- 开发新的业务功能
- 重构现有模块
- 跨领域协作

---

## 1. 领域目录结构

每个领域（Domain）是一个独立目录，内部实现自由组织，外部只能通过 `index.ts` 消费。

```
src/modules/<domain-name>/
├── index.ts           # 唯一对外出口，带完整 JSDoc
├── service.ts         # 业务逻辑
├── repository.ts      # 数据访问
├── types.ts           # 内部类型
├── constants.ts       # 常量定义
├── utils.ts           # 工具函数
├── __tests__/         # 领域内测试
└── SPEC.md            # 领域规格说明
```

---

## 2. 入口文件规范（index.ts）

`index.ts` 是领域的**唯一准入准出文件**，兼作注释文档和 SDK 声明。

### 2.1 必须包含 JSDoc

每个导出的函数/类型必须有完整的 JSDoc 注释：

```typescript
/**
 * 创建任务
 *
 * @description 在指定项目下创建一个新任务，自动分配到默认泳道。
 * @param projectId - 项目 ID
 * @param input - 任务创建参数
 * @returns 创建后的完整任务对象
 * @throws {NotFoundError} 项目不存在
 * @throws {ValidationError} 参数校验失败
 *
 * @example
 * ```typescript
 * const task = await createTask('proj_123', {
 *   title: '实现登录页',
 *   assignedRole: 'DEVELOPER'
 * })
 * ```
 */
export async function createTask(
  projectId: string,
  input: CreateTaskInput
): Promise<Task> {
  // 实现...
}
```

### 2.2 JSDoc 模板

```typescript
/**
 * [函数描述]
 *
 * @description [详细功能说明]
 * @param [参数名] - [参数说明]
 * @returns [返回值说明]
 * @throws {[ErrorType]} [错误场景说明]
 *
 * @example
 * ```typescript
 * [使用示例]
 * ```
 */
```

### 2.3 类型导出

```typescript
/** 任务创建参数 */
export interface CreateTaskInput {
  /** 任务标题（必填，1-100字符） */
  title: string
  /** 任务描述（Markdown 格式） */
  description?: string
  /** 分配角色 */
  assignedRole: string
}

/** 任务状态枚举 */
export enum TaskStatus {
  /** 待处理 */
  PENDING = 'PENDING',
  /** 进行中 */
  IN_PROGRESS = 'IN_PROGRESS',
  /** 已完成 */
  COMPLETED = 'COMPLETED',
}
```

---

## 3. 禁止的引用方式

### 3.1 禁止绕过 index.ts

```typescript
// ❌ 禁止：直接引用内部文件
import { taskService } from '@/modules/tasks/service'

// ✅ 正确：通过 index.ts 导入
import { taskService } from '@/modules/tasks'
```

### 3.2 跨领域引用规范

领域之间禁止直接引用内部实现，只能通过对方的 `index.ts` 导入：

```typescript
// ❌ 禁止：在 tasks 领域直接引用 users 领域内部
import { getUserById } from '@/modules/users/repository'

// ✅ 正确：通过 users 领域 index.ts
import { getUserById } from '@/modules/users'
```

---

## 4. 内部模块组织

### 4.1 service.ts

```typescript
/**
 * 任务服务
 *
 * @description 处理任务相关的业务逻辑，包括创建、查询、更新、删除等操作。
 * 依赖 repository 层进行数据持久化。
 */
class TaskService {
  constructor(
    private readonly repository: TaskRepository,
    private readonly eventBus: EventBus
  ) {}

  /**
   * 创建任务
   */
  async create(projectId: string, input: CreateTaskInput): Promise<Task> {
    // 业务逻辑
  }
}

export const taskService = new TaskService(taskRepository, eventBus)
```

### 4.2 repository.ts

```typescript
/**
 * 任务仓储层
 *
 * @description 封装数据库操作，提供任务数据的增删改查能力。
 * 禁止在此文件直接处理业务逻辑。
 */
class TaskRepository {
  async findById(id: string): Promise<Task | null> {
    // 数据库操作
  }
}
```

---

## 5. 共享库引用规范

禁止在领域内部直接使用原始客户端，必须通过共享库消费：

```typescript
// ❌ 禁止：直接使用 Prisma Client
import { PrismaClient } from '@prisma/client'

// ✅ 正确：通过共享库消费
import { prisma } from '@/lib/prisma'
```

---

## 6. 领域划分原则

### 6.1 单一职责

一个领域应该：
- 封装一组相关的业务能力
- 有清晰的边界和职责
- 独立于其他领域演进

### 6.2 领域识别

| 信号 | 说明 |
|------|------|
| 数据独立 | 有自己独立的实体和聚合根 |
| 业务内聚 | 高度相关的业务逻辑 |
| 独立演进 | 可以独立于其他领域迭代 |
| 团队边界 | 符合团队组织结构 |

---

## 7. 检查清单

- [ ] 目录结构符合规范
- [ ] `index.ts` 是唯一对外出口
- [ ] 所有导出都有 JSDoc 注释
- [ ] 无绕过 `index.ts` 的引用
- [ ] 共享库通过统一入口消费
- [ ] `SPEC.md` 已创建/更新

---

## 参考

- `rules/ddd/workflow.md` - 研发 Workflow
- `rules/ddd/interface.md` - 接口设计规范
- `rules/refactor/` - 重构 SOP
