# 研发 Workflow

> 所有业务需求必须严格按以下流水线推进，不得跳步

## 何时使用

- 开发新的业务功能
- 修复业务 Bug
- 跨领域协作需求

---

## 研发流水线

```
需求 → ASK → PRD → 领域划分 → 接口设计 → TDD → 实现 → 联调 → 验收
```

---

## Step 1：需求澄清（ASK → PRD）

### 1.1 ASK 澄清

收到需求后，先通过 ASK 澄清模糊点：

- 功能目标和边界是什么？
- 核心用户故事是什么？
- 验收标准如何量化？
- 有什么已知约束？

### 1.2 PRD 模板

```markdown
# PRD - [功能名称]

## 1. 功能目标

[一句话描述功能要解决的问题]

## 2. 用户故事

- 作为一个 [角色]，我希望 [功能]，以便 [收益]
- ...

## 3. 验收标准

| # | 标准 | 验证方式 |
|---|------|----------|
| 1 | [标准描述] | [如何验证] |
| 2 | [标准描述] | [如何验证] |

## 4. 边界约束

- [已知的边界条件]
- [已知的限制]

## 5. 涉及领域

| 领域 | 改动类型 | 说明 |
|------|----------|------|
| tasks | 新增 | 创建任务能力 |
| users | 修改 | 新增角色字段 |
```

---

## Step 2：领域划分

### 2.1 确定涉及领域

根据 PRD 确定涉及哪几个领域：

- **单领域需求**：一个 Agent 负责全程
- **多领域需求**：每个领域由独立 Agent 负责开发，另有一个 Agent 负责联调

### 2.2 改动范围明确

每个领域的改动必须明确：

| 改动类型 | 说明 |
|----------|------|
| 新增 | 新增接口/模块 |
| 修改 | 现有接口变更 |
| 内部 | 纯内部实现优化 |

---

## Step 3：接口先行（Contract First）

**在写任何实现之前，先确定接口。**

### 3.1 接口设计

根据 PRD 确定每个涉及领域的 `index.ts` 需要暴露什么接口：

```typescript
// src/modules/tasks/index.ts

/**
 * 创建任务
 *
 * @description 在指定项目下创建新任务
 * @param projectId - 项目 ID
 * @param input - 任务创建参数
 * @returns 创建后的任务对象
 * @throws {NotFoundError} 项目不存在
 * @throws {ValidationError} 参数校验失败
 */
export async function createTask(
  projectId: string,
  input: CreateTaskInput
): Promise<Task>

/**
 * 查询任务列表
 *
 * @description 分页查询指定项目的任务
 * @param projectId - 项目 ID
 * @param options - 查询选项
 * @returns 任务分页列表
 */
export async function listTasks(
  projectId: string,
  options?: ListTasksOptions
): Promise<PaginatedResult<Task>>
```

### 3.2 接口对齐（多领域）

多领域需求时，各领域 Agent 先对齐接口契约：

1. 明确跨领域调用关系
2. 确定数据类型契约
3. 协商错误类型

---

## Step 4：TDD 测试先行

**根据 Step 3 确定的接口，编写测试用例。**

### 4.1 测试文件位置

```
src/modules/tasks/
├── __tests__/
│   ├── createTask.test.ts
│   └── listTasks.test.ts
└── index.ts
```

### 4.2 测试用例编写

```typescript
// src/modules/tasks/__tests__/createTask.test.ts

/**
 * @file 创建任务测试
 *
 * @description 测试 createTask 函数的正常路径、边界条件、错误场景
 */
import { describe, it, expect, vi } from 'vitest'

// Mock 依赖
vi.mock('@/lib/prisma', () => ({
  prisma: {
    task: {
      create: vi.fn(),
    },
  },
}))

describe('createTask', () => {
  it('正常创建任务', async () => {
    // Given
    const projectId = 'proj_123'
    const input = { title: '测试任务', assignedRole: 'DEVELOPER' }

    // When
    const result = await createTask(projectId, input)

    // Then
    expect(result).toMatchObject({
      id: expect.any(String),
      title: '测试任务',
      status: 'PENDING',
    })
  })

  it('项目不存在时抛出 NotFoundError', async () => {
    // Given
    const projectId = 'nonexistent'
    const input = { title: '测试', assignedRole: 'DEVELOPER' }

    // When / Then
    await expect(createTask(projectId, input))
      .rejects
      .toThrow(NotFoundError)
  })

  it('标题为空时抛出 ValidationError', async () => {
    // Given
    const projectId = 'proj_123'
    const input = { title: '', assignedRole: 'DEVELOPER' }

    // When / Then
    await expect(createTask(projectId, input))
      .rejects
      .toThrow(ValidationError)
  })

  it('标题超长时抛出 ValidationError', async () => {
    // Given
    const projectId = 'proj_123'
    const input = { title: 'a'.repeat(101), assignedRole: 'DEVELOPER' }

    // When / Then
    await expect(createTask(projectId, input))
      .rejects
      .toThrow(ValidationError)
  })
})
```

### 4.3 测试覆盖要求

| 场景类型 | 说明 |
|----------|------|
| 正常路径 | Happy path，核心功能 |
| 边界条件 | 空值、最大值、临界值 |
| 错误场景 | 异常情况、权限问题 |

### 4.4 验证

此时实现为空桩，测试应当全部 **FAIL**。

---

## Step 5：实现

**按模块逐个实现领域内部逻辑。**

### 5.1 开发顺序

1. 先实现依赖最少的模块
2. 每实现一个模块，运行 TDD 测试
3. 通过 → 继续下一个模块
4. 不通过 → 返工修复，直到通过

### 5.2 实现规范

```typescript
// src/modules/tasks/service.ts

/**
 * 任务服务
 */
class TaskService {
  async create(projectId: string, input: CreateTaskInput): Promise<Task> {
    // 1. 校验项目存在
    const project = await projectRepository.findById(projectId)
    if (!project) {
      throw new NotFoundError('Project', projectId)
    }

    // 2. 校验输入
    if (!input.title || input.title.length > 100) {
      throw new ValidationError('标题长度为 1-100 字符')
    }

    // 3. 创建任务
    const task = await this.repository.create({
      projectId,
      title: input.title,
      description: input.description,
      assignedRole: input.assignedRole,
      status: TaskStatus.PENDING,
    })

    // 4. 发布事件
    this.eventBus.publish(TaskCreatedEvent.from(task))

    return task
  }
}
```

### 5.3 禁止跳步

**禁止跳过测试直接推进到下一个模块。**

---

## Step 6：联调（多领域）

**所有领域各自 TDD 通过后，进行跨领域集成测试。**

### 6.1 集成测试

```typescript
// src/__tests__/integration/tasks-users.test.ts

/**
 * @file 任务-用户跨域集成测试
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createTask } from '@/modules/tasks'
import { createUser } from '@/modules/users'

describe('Task-User Integration', () => {
  it('创建任务时自动分配创建者', async () => {
    // Given
    const user = await createUser({ name: '测试用户' })
    const project = await createProject({ ownerId: user.id })

    // When
    const task = await createTask(project.id, {
      title: '集成测试任务',
      assignedRole: 'DEVELOPER',
    })

    // Then
    expect(task.createdBy).toBe(user.id)
  })
})
```

### 6.2 问题定位

测试不通过时：
1. 定位到具体领域
2. 返回 Step 5 修复该领域
3. 重新运行集成测试

---

## Step 7：验收

**所有 TDD 测试 + 集成测试通过后，进行验收。**

### 7.1 验收检查点

| 检查项 | 说明 |
|--------|------|
| TDD 测试 | 全部通过 |
| 集成测试 | 全部通过 |
| 类型检查 | `tsc --noEmit` 无新增错误 |
| SPEC 更新 | 涉及的 `SPEC.md` 已同步 |
| PRD 验收 | 逐条确认验收标准 |

### 7.2 产出

- 所有测试通过
- 代码合并到主分支
- `SPEC.md` 已更新

---

## 禁止事项

- 禁止在没有 PRD 的情况下开始编码
- 禁止跳过 TDD 测试直接实现
- 禁止跳过联调直接交付多领域需求
- 禁止在 `index.ts` 中导出没有 JSDoc 的接口

---

## 参考

- `rules/ddd/structure.md` - 领域结构原则
- `rules/ddd/interface.md` - 接口设计规范
