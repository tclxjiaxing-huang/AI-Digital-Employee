# React 测试约定

> 本文件继承 [../common/testing.md](../common/testing.md)，补充 React 前端在组件、Hook、交互与回归方面的约定（融合原 `rules/react-dx` 与 `rules/react-gj`）。

**适用**：本规则补充 **组件测试、Hook 测试、交互测试、异步状态、快照与 E2E**；通用测试底线、TDD 与覆盖率见 **`rules/common/testing.md`**。

**推荐工具（示例）**：Vitest / Jest + React Testing Library + user-event + Playwright / Cypress。若项目已有固定工具链，以项目为准。

**兼容**：React 17、Umi、Jest、`umi test` 等遗留测试链可以继续沿用；新项目再优先现代组合。

---

## 测试优先级与站点级质量（补充，原 react-dx）

以下适用于**大型站点、设计密集型或需跨端验证**的项目；小项目可按需裁剪。

### 视觉回归

- **断点截图**：关键屏幕断点（如 320、768、1024、1440）；**关键区域**：首屏、滚动叙事区、重要交互状态。
- **工具**：视觉密集型工作可优先 Playwright 截图；多主题须覆盖各主题。

### 无障碍（a11y）

- 自动化 a11y 检查；仅键盘导航；`prefers-reduced-motion`；色彩对比度。

### 性能与跨浏览器

- 核心页面可跑 Lighthouse 或同类工具；CWV 目标与 `performance.md` 对齐。
- **跨浏览器最低**：Chrome、Firefox、Safari；关注滚动、动效与降级。
- **响应式尺寸**（示例）：320、375、768、1024、1440、1920；检查溢出与触摸交互。

### E2E 形状（Playwright 示例）

```ts
import { test, expect } from '@playwright/test';

test('landing hero loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
});
```

- **稳定性**：避免脆弱的超时断言；优先框架提供的确定性等待。

### Ant Design Pro / Umi 测试约定（若适用）

- **文件匹配**：常自动执行 `__tests__` 内文件，或 `*.test.*`、`*.spec.*`、`*.e2e.*`。
- **存放**：与被测代码**同级或就近**。
- **常用命令**：`npm test`、`npm run test -- --coverage`（以项目 `package.json` 为准）。

### React 18 与测试环境注意

1. **`act()`**：异步或用户事件触发的更新须正确包裹；较新 `user-event` 常已内置 `act()`。
2. **异步 UI**：优先 `findBy*`；并发下 UI 更新可能不同步。
3. **挂载 API**：使用 `createRoot`；`@testing-library/react` 建议 **v13+**（与项目一致为准）。
4. **Strict Mode**：开发/测试下 effect 可能 mount → unmount → mount；依赖执行次数的用例须审视；副作用须有健壮 cleanup。

**React 17 及以下**：可能仍对应 `ReactDOM.render` 与 Testing Library v12 等；`setTimeout`/`Promise` 内更新批处理行为与 18 不同，可能更频繁需要 `act()`。

### 高级实践（原 react-dx）

- **网络 Mock**：优先 **MSW** 在网络层拦截，避免只 Mock `axios`/`fetch` 实现而脱离真实链路。
- **全局 setup**：`jest-dom`、matchMedia 等 mock 收敛到 `setupTests.ts` / 测试配置 `setupFilesAfterEnv`。

## 测试框架（示例）

| 类型 | 工具 | 用途 |
|------|------|------|
| 单元 / 组件 | Vitest / Jest | 纯函数、组件、Hook 行为测试 |
| 交互模拟 | React Testing Library + user-event | 从用户视角驱动交互 |
| 网络 Mock | MSW 或项目既有 mock 层 | 保持契约一致的网络边界测试 |
| E2E | Playwright / Cypress | 关键用户流程与视觉/交互回归 |

---

## 推荐 React 单测基线（示例，非强制迁移）

| 场景 | 推荐组合 | 说明 |
|------|----------|------|
| Vite React SPA | Vitest + RTL + user-event + MSW | 启动快、与 Vite 构建链一致，适合作为默认单测基线 |
| Next.js / 既有 Jest / Umi 项目 | Jest、`umi test` 或项目既有测试器 + RTL + user-event | 沿用项目既有运行时与 mock 生态，不为对齐规范强行迁移 |
| 通用组件库 / 基础组件层 | Vitest / Jest + RTL + user-event + 必要的视觉回归 | 公共组件需要更稳定的公开契约测试 |
| 关键页面集成 | 单测栈 + MSW + 路由/Provider 宿主封装 | 用于验证真实状态流与页面编排，而不是只测孤立组件 |

---

## 遗留项目兼容说明

- 对 React 17、Umi、Ant Design 旧项目，优先沿用仓库当前测试工具链与执行入口，例如 Jest、`umi test`、项目自带 mock 方案。
- 不为对齐本规则强行把老项目整体迁到 Vitest、Playwright 或新的测试目录结构。
- 若项目仍存在历史测试写法，新增或改动测试优先选择**当前团队可维护、可稳定运行**的方案；逐步收敛优于一次性全面迁移。

## 无测试项目的渐进补测

- 若项目当前几乎没有自动化测试，不要求一次性补齐完整测试体系，但**中高风险改动**不应完全裸改。
- 优先补离改动最近的一层测试，建议顺序：
    1. 纯函数、映射器、工具函数
    2. 自定义 Hook 或共享组件
    3. 页面级集成测试
    4. 关键流程 E2E
- 若受限于遗留环境暂时无法补自动化测试，必须在交付说明中写明限制，并给出可重复的手动验证步骤；不能直接宣称“已验证”。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 测试目标 | **优先测试用户行为与可见结果**，不要围绕组件内部实现细节、私有 state 或 Hook 调用次数写脆弱测试。 |
| 查询方式 | React Testing Library 查询优先级：`getByRole` → `getByLabelText` / `getByText` → 其它；**避免**默认使用 `data-testid`。 |
| 交互 | 用户交互优先使用 `userEvent`，而不是直接调用 DOM 事件或组件实例方法。 |
| Hook | 自定义 Hook 通过 `renderHook` 或最小宿主组件测试；**不要**为了测试 Hook 暴露额外生产接口。 |
| 异步 | 异步 UI 使用 `findBy...`、`waitFor` 或项目既有等待工具；**不要**靠任意 `setTimeout` 猜时序。 |
| 快照 | 快照仅用于**稳定、纯展示型** UI；复杂业务组件、频繁变化 DOM 结构**避免**滥用快照。 |
| 组件库 | 通用组件库或二次封装组件必须围绕**公开 API、交互语义与无障碍行为**测试，而不是只靠人工点测。 |

---

## 1. 测试分层

- **单元/组件测试**：覆盖纯函数、格式化工具、展示组件、受控组件、表单校验、条件渲染。
- **集成测试**：覆盖页面级组合、路由切换、Provider / store 联动、请求成功/失败状态流转。
- **端到端测试**：覆盖关键用户路径，如登录、搜索、提交流程、权限拦截、核心支付或配置流。
- 组件测试优先验证：
    - 初始渲染
    - 用户操作后的 UI 变化
    - 加载态 / 空态 / 错误态
    - 回调是否以正确语义触发

### 推荐分层模型

| 层级 | 速度 | 真实性 | 典型对象 |
|------|------|--------|----------|
| Unit | 快 | 低 | 纯函数、格式化、映射器 |
| Component | 较快 | 中 | 受控组件、表单、展示交互 |
| Integration | 中 | 中高 | 页面、Provider、路由、请求状态流 |
| E2E | 慢 | 高 | 关键用户流程、权限与完整回归 |

---

## 2. 组件与交互测试

- 使用 React Testing Library 从**用户视角**渲染组件；断言以“页面上看到了什么、能操作什么”为主。
- 查询优先语义化元素：按钮、输入框、对话框、表格、提示文本、标题层级。
- 表单测试要覆盖：
    - 默认值
    - 输入变化
    - 校验失败提示
    - 提交成功/失败
- 条件渲染至少覆盖主成功路径和一个关键失败路径；不要只测 happy path。
- 组件依赖复杂 Provider 时，优先封装统一 `renderWithProviders` 工具，而不是每个测试手工拼装重复样板。

### 2.1 可访问性交互测试

- 弹窗、抽屉、下拉、菜单、Tabs、Popover 等交互组件，至少覆盖一次**键盘路径**：`Tab`、`Shift+Tab`、`Enter`、`Space`、`Escape` 等关键按键行为。
- 需要焦点管理的组件，测试应验证**打开后焦点进入、关闭后焦点返回、禁用区域不可误聚焦**，避免只测鼠标点击。
- 断言优先基于语义角色与可访问名称，例如 `role="dialog"`、`role="tab"`、`aria-selected`、`aria-expanded`、错误提示关联关系等。
- 表单校验除可见错误文案外，还应覆盖 `label` 关联、必填状态、错误状态是否可被辅助技术感知。
- 交互组件若声明支持无障碍，不要只测试“能显示出来”，还要测试用户是否能**用键盘完整走通主流程**。

### 2.2 通用组件库与基础组件测试

- 通用按钮、弹窗、表单字段、表格包装组件等基础组件，至少覆盖：
    - 默认渲染与主要变体
    - `disabled` / `loading` / `readonly` 等关键状态
    - 回调触发语义是否正确
    - 键盘与焦点行为
    - 关键 `aria-*` 或语义角色
- 若组件是对第三方库的二次封装，测试重点放在**本项目暴露的 API 契约**，不要把断言绑死在第三方内部 DOM 结构上。
- 涉及设计令牌、主题切换、尺寸变体的通用组件，优先补 Storybook 或视觉回归；但视觉回归不替代交互与无障碍测试。
- 通用组件库改动的测试标准应高于页面私有组件，因为一处回归可能影响多个页面。

---

## 3. Hook、异步与状态流

- 自定义 Hook 聚焦一个能力，就为该能力写一组聚焦测试；不要把多个业务场景挤进一个巨型 Hook 测试文件。
- 涉及请求、轮询、订阅、定时器、取消逻辑时，测试需覆盖：
    - 初始 loading
    - 成功结果
    - 错误结果
    - 卸载或参数变化后的清理/取消
- 使用 fake timers 前先确认该测试确实依赖时间推进；能不用就不用，避免把测试写成定时器实现细节。
- 依赖 React Query、SWR、Redux、Zustand、Context 等状态库时，测试应围绕**状态对 UI 的影响**，而不是内部实现细节。

---

## 4. Mock 边界与契约对齐

- Mock 优先发生在**网络边界、时间边界、浏览器能力边界**，不要把整个组件树都 mock 掉。
- 请求 mock 的返回结构应与真实契约一致；类型、状态码语义、错误载荷不要自造一套“测试专用协议”。
- 对第三方组件库，优先保留真实行为；仅在体积、环境限制或不稳定因素明显时做最小 mock。
- 若组件只依赖项目自己的 `services/` 或 `repositories/`，优先 mock 这一层，而不是在组件里伪造一堆 props 数据流。

---

## 5. 快照、视觉回归与 E2E

- 快照适合：
    - 纯展示组件
    - 设计令牌驱动的固定结构
    - 变化频率低且输出稳定的 UI
- 快照不适合：
    - 大型容器组件
    - 依赖时间、随机值、动画、异步请求的页面
    - 经常改 DOM 结构的交互型组件
- 关键页面或高风险 UI 变更，优先补视觉回归或 E2E，而不是试图用超大快照覆盖一切。
- E2E 重点覆盖用户真正关心的主路径，不要把所有细枝末节都推给 E2E。

---

## 6. 测试组织（示例）

```text
src/
├── components/
│   ├── common/
│   │   ├── DataTable.tsx
│   │   └── __tests__/
│   │       └── DataTable.test.tsx
├── hooks/
│   ├── useUserSearch.ts
│   └── __tests__/
│       └── useUserSearch.test.ts
├── pages/
│   ├── HomePage.tsx
│   └── __tests__/
│       └── HomePage.test.tsx
└── test/
    ├── renderWithProviders.tsx
    ├── msw/
    └── e2e/
        └── home.spec.ts
```

- 测试可以与源文件同目录放置，也可以按项目约定集中；关键是**查找路径稳定、职责清楚**。
- 公共测试工具（如 `renderWithProviders`、mock server、fixture builders）集中在统一测试目录，不要每个文件重复造。

---

## 7. TDD 与验证命令

推荐节奏：

1. **RED**：先写失败测试，确认失败原因与需求缺口一致。
2. **GREEN**：写最小实现让测试通过。
3. **REFACTOR**：整理结构、抽取复用并重跑同批测试。
4. **VERIFY**：执行项目约定的 lint / typecheck / build / E2E。

命令示例以项目实际为准，可参考：

```bash
<包管理器> run test
<包管理器> run lint
<包管理器> run typecheck
<包管理器> run build
<包管理器> run test:e2e
```

---

## 8. 禁止事项

- **禁止**只校验 props 回调有没有被调用，而不验证用户可见结果有没有变化。
- **禁止**为方便断言而暴露测试专用生产接口或把实现细节塞到 DOM 上。
- **禁止**大量使用快照代替真正的交互测试与状态流测试。
- **禁止**把脱离真实契约结构的假数据当成主要测试样本。
- **禁止**只跑最顺手的一两条组件测试就宣称前端改动“已验证”。

---

## 9. React 测试验收清单

- [ ] 主路径、关键失败路径、空态或错误态已覆盖其一或多项
- [ ] 查询方式优先语义化，未默认滥用 `data-testid`
- [ ] 交互使用 `userEvent` 或等价用户层抽象
- [ ] 异步等待基于真实状态变化，而不是随意 sleep
- [ ] mock 边界清晰，未伪造脱离契约的测试返回
- [ ] 需要时已补页面级或 E2E 回归，而非只写脆弱快照

---

## 参考

- [../common/testing.md](../common/testing.md)
- [coding-style.md](./coding-style.md)
- [patterns.md](./patterns.md)

---

**说明**：若本文件与项目 `AGENTS.md`、测试平台约定或业务方最新书面配置冲突，以**项目侧**为准。
