# 接口设计规范

> 领域 `index.ts` 的接口设计标准和文档规范

## 何时使用

- 设计新的领域接口
- 审查现有接口
- 编写领域 API 文档

---

## 1. 接口设计原则

### 1.1 单一职责

一个函数只做一件事：

```typescript
// ❌ 不好：职责过多
async function createAndAssignTask(projectId, input, userId) {
  const task = await createTask(projectId, input)
  await assignTask(task.id, userId)
  await sendNotification(task.id)
  return task
}

// ✅ 好：职责单一
async function createTask(projectId, input): Promise<Task>
async function assignTask(taskId, userId): Promise<void>
```

### 1.2 明确语义

函数名应清晰表达意图：

```typescript
// ❌ 不好：语义模糊
function getData(id: string)

// ✅ 好：语义明确
function getTaskById(id: string): Promise<Task | null>
function getTaskCount(projectId: string): Promise<number>
```

### 1.3 幂等性

- 查询类操作天然幂等
- 变更类操作应考虑幂等实现

```typescript
// 幂等：重复调用结果一致
async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task>

// 非幂等：需要额外处理
async function incrementViewCount(id: string): Promise<number>
```

---

## 2. 函数签名规范

### 2.1 输入参数

```typescript
/**
 * 查询任务列表
 *
 * @param projectId - 项目 ID
 * @param options - 查询选项
 * @param options.status - 按状态筛选（可选）
 * @param options.page - 页码（默认 1）
 * @param options.pageSize - 每页数量（默认 20）
 */
async function listTasks(
  projectId: string,
  options?: ListTasksOptions
): Promise<PaginatedResult<Task>>
```

### 2.2 返回值

```typescript
/**
 * @returns 任务分页列表，包含 total、page、pageSize 信息
 */
async function listTasks(projectId: string): Promise<PaginatedResult<Task>>

/**
 * @returns 创建后的任务对象
 * @throws {NotFoundError} 项目不存在
 */
async function createTask(projectId: string): Promise<Task>
```

### 2.3 错误类型

```typescript
/**
 * @throws {NotFoundError} 资源不存在
 * @throws {ValidationError} 参数校验失败
 * @throws {AuthorizationError} 无权限操作
 * @throws {ConflictError} 资源冲突
 */
async function updateTask(id: string, input: UpdateTaskInput): Promise<Task>
```

---

## 3. 错误类型定义

### 3.1 错误类层次

```typescript
// src/lib/errors/index.ts

/**
 * 应用错误基类
 */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'AppError'
  }
}

/**
 * 资源不存在
 */
export class NotFoundError extends AppError {
  constructor(resource: string, id: string | number) {
    super(
      'NOT_FOUND',
      `${resource} 不存在: ${id}`,
      { resource, id }
    )
    this.name = 'NotFoundError'
  }
}

/**
 * 参数校验失败
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', message, details)
    this.name = 'ValidationError'
  }
}

/**
 * 无权限操作
 */
export class AuthorizationError extends AppError {
  constructor(message = '无权限执行此操作') {
    super('AUTHORIZATION_ERROR', message)
    this.name = 'AuthorizationError'
  }
}

/**
 * 资源冲突
 */
export class ConflictError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CONFLICT', message, details)
    this.name = 'ConflictError'
  }
}
```

### 3.2 错误使用示例

```typescript
// src/modules/tasks/service.ts

async function createTask(projectId: string, input: CreateTaskInput): Promise<Task> {
  // 校验项目存在
  const project = await projectService.findById(projectId)
  if (!project) {
    throw new NotFoundError('Project', projectId)
  }

  // 校验输入
  if (!input.title) {
    throw new ValidationError('标题不能为空')
  }
  if (input.title.length > 100) {
    throw new ValidationError('标题长度不能超过 100 字符')
  }

  // ... 业务逻辑
}
```

---

## 4. 类型定义规范

### 4.1 输入类型

```typescript
/**
 * 创建任务输入
 */
export interface CreateTaskInput {
  /** 任务标题（必填，1-100 字符） */
  title: string
  /** 任务描述（Markdown 格式） */
  description?: string
  /** 分配角色 */
  assignedRole: string
  /** 优先级 */
  priority?: TaskPriority
}

/**
 * 更新任务输入
 */
export interface UpdateTaskInput {
  /** 任务标题（可选） */
  title?: string
  /** 任务描述（可选） */
  description?: string
  /** 状态（可选） */
  status?: TaskStatus
}
```

### 4.2 输出类型

```typescript
/**
 * 任务
 */
export interface Task {
  /** 任务 ID */
  id: string
  /** 项目 ID */
  projectId: string
  /** 任务标题 */
  title: string
  /** 任务描述 */
  description?: string
  /** 状态 */
  status: TaskStatus
  /** 优先级 */
  priority: TaskPriority
  /** 创建者 ID */
  createdBy: string
  /** 创建时间 */
  createdAt: Date
  /** 更新时间 */
  updatedAt: Date
}

/**
 * 任务分页结果
 */
export interface PaginatedResult<T> {
  /** 数据列表 */
  data: T[]
  /** 总数 */
  total: number
  /** 当前页 */
  page: number
  /** 每页数量 */
  pageSize: number
  /** 总页数 */
  totalPages: number
}
```

### 4.3 枚举类型

```typescript
/**
 * 任务状态
 */
export enum TaskStatus {
  /** 待处理 */
  PENDING = 'PENDING',
  /** 进行中 */
  IN_PROGRESS = 'IN_PROGRESS',
  /** 已完成 */
  COMPLETED = 'COMPLETED',
  /** 已取消 */
  CANCELLED = 'CANCELLED',
}

/**
 * 任务优先级
 */
export enum TaskPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  URGENT = 3,
}
```

---

## 5. JSDoc 完整模板

```typescript
/**
 * 创建任务
 *
 * @description 在指定项目下创建一个新任务，自动分配到默认泳道。
 *              创建成功后会自动发布 TaskCreated 事件。
 *
 * @param projectId - 项目 ID，必须是已存在的项目
 * @param input - 任务创建参数
 * @param input.title - 任务标题，必填，1-100 字符
 * @param input.description - 任务描述，Markdown 格式，可选
 * @param input.assignedRole - 分配角色，必填
 * @param input.priority - 优先级，默认 NORMAL
 *
 * @returns 创建后的完整任务对象，包含自动生成的 ID 和时间戳
 *
 * @throws {NotFoundError} 项目不存在
 * @throws {ValidationError} 参数校验失败（标题为空或超长）
 * @throws {AuthorizationError} 无权限在项目下创建任务
 *
 * @example
 * ```typescript
 * // 基础用法
 * const task = await createTask('proj_123', {
 *   title: '实现用户登录功能',
 *   assignedRole: 'DEVELOPER'
 * })
 *
 * // 带描述和优先级
 * const task = await createTask('proj_123', {
 *   title: '紧急修复',
 *   description: '# 问题描述\n登录页面白屏',
 *   assignedRole: 'DEVELOPER',
 *   priority: TaskPriority.URGENT
 * })
 * ```
 *
 * @see {@link getTaskById} - 通过 ID 获取任务详情
 * @see {@link listTasks} - 查询任务列表
 * @see {@link updateTask} - 更新任务
 */
export async function createTask(
  projectId: string,
  input: CreateTaskInput
): Promise<Task> {
  // 实现...
}
```

---

## 6. 接口审查清单

- [ ] 函数名语义明确
- [ ] 参数有类型注解
- [ ] 返回值有类型注解
- [ ] 所有错误类型已文档化
- [ ] 有完整 JSDoc 注释
- [ ] 有使用示例
- [ ] 职责单一
- [ ] 错误类型定义在 `errors.ts`

---

## 参考

- `rules/ddd/structure.md` - 领域结构原则
- `rules/ddd/workflow.md` - 研发 Workflow
