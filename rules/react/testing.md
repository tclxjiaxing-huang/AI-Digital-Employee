> This file extends [common/testing.md](../common/testing.md) with web-specific testing content.

# React 测试规范 (Web Testing Rules)

本规范基于 React 官方文档、Ant Design Pro 实践及现代 Web 最佳实践整理，适用于前端 React 项目的自动化测试体系（包含单元测试、视觉回归、端到端测试等），并重点标注了 React 18 与旧版本在测试环境下的行为差异。

## 1. 测试优先级策略 (Priority Order)

### 1.1 视觉回归测试 (Visual Regression)
- **断点截图**：针对关键屏幕断点（320, 768, 1024, 1440）进行截图测试。
- **关键区域**：重点测试首屏（Hero sections）、滚动叙事区域（Scrollytelling sections）及有意义的交互状态。
- **工具推荐**：对于视觉密集型工作，强烈推荐使用 Playwright 的截图功能。
- **主题覆盖**：如果系统同时支持深色和浅色等多种主题，必须对两种主题都进行覆盖测试。

### 1.2 无障碍测试 (Accessibility)
- 运行自动化的无障碍（a11y）检查。
- 测试仅键盘导航（Keyboard navigation）的可用性。
- 验证“减弱动态效果”（reduced-motion）系统的偏好行为。
- 验证文本与背景的色彩对比度。

### 1.3 性能测试 (Performance)
- 针对有意义的核心页面运行 Lighthouse 或同等性能分析工具。
- 保证核心 Web 指标（Core Web Vitals, CWV）达到 `performance.md` 中设定的目标。

### 1.4 跨浏览器测试 (Cross-Browser)
- **最低要求**：Chrome, Firefox, Safari。
- 重点测试滚动表现、动画动效（Motion）以及不支持新特性的降级（Fallback）表现。

### 1.5 响应式测试 (Responsive)
- **测试尺寸**：320, 375, 768, 1024, 1440, 1920。
- 验证在上述所有尺寸下不存在内容溢出（Overflow）问题。
- 验证移动端的触摸交互（Touch interactions）表现是否正常。

## 2. E2E 测试规范 (E2E Shape)

使用 Playwright 编写端到端测试时，参考以下代码范式：

```ts
import { test, expect } from '@playwright/test';

test('landing hero loads', async ({ page }) => {
  await page.goto('/');
  // 避免基于超时的脆弱断言，优先使用确定性等待
  await expect(page.locator('h1')).toBeVisible();
});
```

- **稳定性**：坚决避免基于超时时间的脆弱断言（flaky timeout-based assertions）。
- **确定性等待**：优先使用测试框架内置的确定性等待机制（prefer deterministic waits）。

## 3. 单元测试规范 (Unit Tests)

- **测试重点**：核心测试工具函数（utilities）、数据转换逻辑（data transforms）以及自定义 Hooks。
- **视觉组件策略**：对于高度视觉化的组件，视觉回归测试通常比脆弱的 DOM 结构断言（brittle markup assertions）能提供更明确的信号（more signal）。
- **覆盖率补充**：视觉回归测试是对代码覆盖率目标的补充，但**不能完全替代它**。
- **以用户行为为中心**：测试 React 组件时，应关注用户的可见交互和 DOM 输出，而不是组件的内部状态（state）或私有方法。
- **元素查询优先级**：
  1. 优先使用语义化和无障碍（a11y）查询：`getByRole`、`getByLabelText`。
  2. 其次使用文本查询：`getByText`、`getByDisplayValue`。
  3. 最后兜底：`getByTestId`（需配合 `data-testid` 属性）。
- **断言增强**：必须引入 `@testing-library/jest-dom`，使用 `toBeInTheDocument()` 等语义化断言方法。

## 4. 框架选型与命令规范

### 4.1 框架推荐
- **核心测试库**：优先使用 **React Testing Library (RTL)** 结合 **Jest** 或 **Vitest**。官方不再推荐 Enzyme。
- **现代化构建**：对于基于 Vite / Umi 4 等现代化工具的项目，优先推荐 **Vitest** 替代 Jest。

### 4.2 Ant Design Pro 测试规范
基于 Umi 与 Ant Design Pro 架构的项目，内置测试套件规范如下：
- **文件匹配约定**：自动执行 `__tests__` 文件夹内的文件，或后缀为 `*.test.{js,ts,tsx}`、`*.spec.{js,ts,tsx}`、`*.e2e.{js,ts,tsx}` 的文件。
- **存放建议**：测试文件应尽量与**被测试代码的同级目录**保持一致。
- **常用测试命令**：
  - `npm run test` 或 `npm test`：执行所有测试用例。
  - `npm run test -- --coverage`：执行测试并生成代码覆盖率报告。

## 5. React 版本差异与测试细节注意事项

React 18 引入了并发渲染及全新的 Root API，对测试环境及库的版本有直接影响。

### 5.1 React 18 及以上版本的测试特点
1. **`act()` 函数的严格要求与自动批处理**
   - 任何触发状态更新的异步操作或用户事件，都**必须包裹在 `act()` 中**，否则会触发 Warning。
   - **注**：较新版 `@testing-library/user-event` 等工具通常已在其内部自动调用了 `act()`。
2. **异步渲染与 `findBy` 优先**
   - 并发渲染导致 UI 更新可能不再同步。操作后优先使用 `findBy*`（如 `findByRole`）查询并 `await`，其内部自带了等待重试逻辑。
3. **全新的挂载 API (`createRoot`)**
   - 必须使用 `createRoot` 替代废弃的 `ReactDOM.render`。请确保 `@testing-library/react` 升级至 **v13** 及以上版本。
4. **`useEffect` 双重调用 (Strict Mode 影响)**
   - 开发与测试模拟环境下，Strict Mode 会导致组件“挂载 -> 卸载 -> 重新挂载”，`useEffect` 执行两次。强依赖执行次数的测试用例可能失败，副作用必须具备健壮的清除机制（Cleanup）。

### 5.2 React 18 以下版本 (如 v16, v17) 的测试特点
1. **渲染 API 差异**：依赖传统的 `ReactDOM.render`（对应 `@testing-library/react` v12 及以下）。
2. **批处理局限**：`setTimeout` 或 `Promise` 中触发的更新不会自动批处理，需更频繁地手动使用 `act()` 避免警告。

## 6. 高级测试实践
1. **网络请求拦截**：不建议直接 Mock `axios` / `fetch` 函数的实现。推荐使用 **MSW (Mock Service Worker)** 在网络层拦截请求，最大程度保持组件的网络请求链路真实可靠。
2. **全局配置隔离**：将诸如 `import '@testing-library/jest-dom'`、全局对象的 Mock（如 `window.matchMedia`）收敛在专门的 `tests/setupTests.ts` 中，并通过测试框架的 `setupFilesAfterEnv` 选项自动引入。