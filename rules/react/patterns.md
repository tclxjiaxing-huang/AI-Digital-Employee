---
description: React 惯用模式（组合模式、状态提升、Context、Render Props、复合组件、并发特性、性能优化、错误边界、数据获取模式）；组件编码风格见 coding-style.md，Hooks 规范见 hooks.md
globs: src/**/*.{ts,tsx}
alwaysApply: false
---

# React 惯用模式

**适用**：本规则约束 **React 设计模式的选型与实现**，包括组件组合、状态管理分类、URL 状态、数据共享、性能优化、并发模式与错误处理。不重复组件整体写法（见 `coding-style.md`）与 Hook 规范（见 `hooks.md`）。

**版本基线**：React **18**（并发渲染、自动批量更新、`createRoot`、`useTransition`、`useDeferredValue`）为主线；与 **React 17 及以下**有行为差异的条目，单独标注 `[≤17]` 与 `[18+]`。

**栈上下文**：Umi + Ant Design Pro 5.x；TypeScript 严格模式。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 模式选择 | 优先使用 **组合（Composition）**，避免过度继承与深层 HOC 嵌套；超过 3 层 HOC 时，**必须**改用 Hook 组合。 |
| 状态分类 | 严格区分并隔离 Server state、Client state、URL state 和 Form state；**禁止**将服务端状态复制（duplicate）到客户端 Store 中。 |
| URL 状态 | 可分享的状态（如筛选条件、分页、排序、当前 Tab）**必须**同步到 URL 中。 |
| Context 边界 | Context **禁止**用于替代局部 Props；只在跨组件树层级（≥ 3 层）或真正「全局共享」的数据才使用 Context。 |
| 渲染属性 | 逻辑复用优先 Hook，但当**行为共享而 DOM 结构多变**时，使用 Render Props 或 Slots；将键盘、焦点、ARIA 逻辑保留在无头（Headless）层。 |
| 状态共置 | 状态**必须**放在「需要它的最低层公共祖先」；通过推导（Derive values）计算状态，**禁止**存储多余的派生状态。 |
| 并发安全 [18+] | `useTransition` / `useDeferredValue` 标记的更新，不得依赖「更新完成的确切时机」；副作用不应写在渲染函数中。 |
| `memo` 使用 | `React.memo` / `useMemo` / `useCallback` **禁止**无脑全局套用；先 Profiler 定位瓶颈，再按需添加。 |
| 错误边界 | 每个**异步数据区域**和**独立功能模块**都**必须**用 `ErrorBoundary` 包裹，防止局部错误导致整页崩溃。 |
| 数据获取 | 优先使用成熟库（SWR / React Query）实现 SWR（Stale-While-Revalidate）模式，**禁止**手动封装复杂的缓存重发逻辑；并行加载独立数据，**禁止**父子组件瀑布流请求。 |

---

## 1. 组件组合模式（Composition）

### 1.1 Children 透传（Containment）

最基础的组合模式：父组件不关心子内容，通过 `children` 传递。

```tsx
// ✅ 通用容器组件：不关心内容
interface CardProps {
  title: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}

function Card({ title, extra, children }: CardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span>{title}</span>
        {extra}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

// 使用方决定内容
<Card title="用户信息" extra={<Button>编辑</Button>}>
  <UserProfile userId={userId} />
</Card>
```

**要点**：

- 容器组件只管「壳」（布局、样式、交互状态）；不关心 `children` 是什么。
- `children` 类型用 `React.ReactNode`（允许任意可渲染内容）；若要限制，用泛型约束。
- 相比 HOC，此模式更易读、更易追踪渲染树。

### 1.2 插槽与 Render Props（Named Slots / Render Props）

当行为（Behavior）需要共享，但标记（Markup）或视觉必须变化时，使用具名插槽或 Render Props。

```tsx
// ✅ 具名插槽：语义清晰
interface LayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

function PageLayout({ header, sidebar, footer, children }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <header>{header}</header>
      <aside>{sidebar}</aside>
      <main>{children}</main>
      {footer && <footer>{footer}</footer>}
    </div>
  );
}
```

**设计原则**：

- 保持键盘处理、ARIA 属性和焦点逻辑在无头（Headless）容器层中。
- **禁止** 用 `React.Children.toArray` + 类型判断做「魔法插槽」（难以追踪，TypeScript 无法校验）。

### 1.3 复合组件模式（Compound Components）

当相关联的 UI 共享状态与交互语义时，使用复合组件。相比于传递庞大的配置对象（Prop Drilling），这种模式对复杂组件更友好。

```tsx
// ✅ 复合组件：由父组件拥有状态，子组件通过 Context 消费
<Tabs defaultValue="overview">
  <Tabs.List>
    <Tabs.Trigger value="overview">概览</Tabs.Trigger>
    <Tabs.Trigger value="settings">设置</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview"><OverviewPanel /></Tabs.Content>
  <Tabs.Content value="settings"><SettingsPanel /></Tabs.Content>
</Tabs>
```

**设计原则**：
- 父组件（`Tabs`）拥有并管理状态。
- 子组件（`Tabs.Trigger`, `Tabs.Content`）通过 Context 隐式消费状态。
- 在构建复杂 Widget 时，优先采用此模式而非 Prop Drilling。

### 1.4 容器与展示组件分离（Container / Presentational Split）

通过分离数据层与渲染层，提升组件纯度与可测试性。

- **容器组件（Container components）**：负责拥有数据加载逻辑和副作用（Side effects）。
- **展示组件（Presentational components）**：只接收 props 并渲染 UI。
- 展示组件应当保持纯粹（Pure），无副作用，不直接发请求。

---

## 2. 状态管理与 URL 状态

### 2.1 状态分离与工具选型

在现代 React 中，必须将不同性质的状态区分对待，选用对应的工具：

| 关注点（Concern） | 推荐工具库（Tooling） | 场景说明 |
|-------------------|----------------------|----------|
| **Server state** (服务端状态) | TanStack Query, SWR, tRPC, `useModel`(Umi) | 缓存、异步、共享、后台刷新 |
| **Client state** (客户端状态) | Zustand, Jotai, signals, Context | UI 弹窗开关、当前拖拽项等全局临时状态 |
| **URL state** (路由状态) | search params, route segments | 刷新不丢失、可分享的视图参数 |
| **Form state** (表单状态) | React Hook Form, AntD `Form` | 字段校验、实时输入、脏检查 |

**核心纪律**：
- **禁止**将 Server state 复制（Duplicate）到客户端的 store（如 Redux/Zustand）中。使用专门的缓存查询库。
- 优先**推导值（Derive values）**，而不是在状态中存储冗余的计算结果。

### 2.2 URL 作为状态（URL As State）

将可分享的视图状态持久化到 URL 中。当用户复制链接发给同事，或刷新页面时，页面应当恢复原状。

必须存入 URL 的状态包括：
- 筛选条件（filters）
- 排序规则（sort order）
- 分页页码与条数（pagination）
- 当前激活的标签页（active tab）
- 搜索关键字（search query）

### 2.3 状态提升（Lifting State Up）

两个组件需要共享同一局部状态时，将状态移到**最近公共祖先**，再通过 props 向下分发。

```tsx
// ✅ 提升到公共父组件
function SearchPage() {
  const [query, setQuery] = useState('');

  return (
    <>
      <SearchBar value={query} onChange={setQuery} />
      <ResultList query={query} />
    </>
  );
}

// 子组件变为受控：只接收 props，不持有重复状态
function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}
```

---

## 3. 数据获取模式（Data Fetching）

### 3.1 Stale-While-Revalidate (SWR)

现代数据获取的标准模式：
- **立即返回缓存数据**（Stale data）。
- **在后台静默重新验证**（Revalidate）。
- 优先使用现成的库（如 `SWR`, `TanStack Query`, 或 Umi 的 `useRequest`），**禁止**手动封装此模式。

### 3.2 乐观更新（Optimistic Updates）

适合：点赞、收藏、状态切换等「即时反馈」操作。

实现步骤与原则：
1. **快照当前状态**（Snapshot current state）。
2. **应用乐观更新**（Apply optimistic update，立即修改 UI）。
3. **失败时回滚**（Roll back on failure）。
4. **抛出明显的错误反馈**（Emit visible error feedback when rolling back）。

```tsx
function useLike(postId: string) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);

  async function toggleLike() {
    // 1. 快照并乐观更新
    const prev = { liked, count };
    setLiked(!liked);
    setCount(c => liked ? c - 1 : c + 1);

    try {
      await likePost(postId, !liked);
    } catch {
      // 3 & 4. 失败回滚并提示
      setLiked(prev.liked);
      setCount(prev.count);
      message.error('操作失败，请重试');
    }
  }

  return { liked, count, toggleLike };
}
```

### 3.3 并行加载（Parallel Loading）

- **并行获取独立数据**（Fetch independent data in parallel），例如使用 `Promise.all` 或并发运行多个 SWR hooks。
- **避免父子请求瀑布流**（Avoid parent-child request waterfalls）。不要等父组件的接口返回后，才渲染子组件并触发子组件的接口（除非子组件接口依赖父组件结果）。
- **合理预取**（Prefetch）：当有充分理由时，预取用户很可能访问的下一个路由或状态数据。

### 3.4 基础请求模式与 Suspense [18+]

React 18 推荐将数据请求与 `Suspense` 集成，实现声明式 loading 状态。

```tsx
// ✅ 声明式数据获取：组件本身不处理 loading/error，由边界统一处理
function UserProfileSuspense({ userId }: { userId: string }) {
  // 假设 useUserSuspense 内部使用 use() 或 Suspense-compatible 的库
  const user = useUserSuspense(userId);
  return <UserProfileView user={user} />;
}

// 父组件：声明式地配置加载态与错误态
function UserProfileSection({ userId }: { userId: string }) {
  return (
    <ErrorBoundary fallback={<ErrorState />}>
      <Suspense fallback={<Skeleton active />}>
        <UserProfileSuspense userId={userId} />
      </Suspense>
    </ErrorBoundary>
  );
}
```

---

## 4. Context 模式

### 4.1 何时使用 Context

Context 解决「prop drilling」（多层透传）问题，**不是**状态管理的替代品。

```
正确使用 Context 的场景：
✅ 主题（theme）、语言（locale）——真正全局且低频变化
✅ 当前登录用户信息
✅ 复合组件内部共享状态（见 §1.3）
✅ 跨越 3+ 层的稳定配置

错误使用 Context 的场景：
❌ 高频更新的数据（会导致消费该 Context 的所有组件重渲染）
❌ 只有 1~2 层的 props 传递（直接传 props 即可）
❌ 替代服务端数据缓存（应当用 SWR/TanStack Query）
```

### 4.2 Context 分裂与读写分离

将「读数据」和「写数据」拆成两个 Context，避免只需要触发操作的组件因数据变化重渲染。

```tsx
// ✅ 分裂 Context：读写分离
interface ThemeState {
  theme: 'light' | 'dark';
}
interface ThemeDispatch {
  setTheme: (theme: 'light' | 'dark') => void;
}

const ThemeStateContext   = createContext<ThemeState   | null>(null);
const ThemeDispatchContext = createContext<ThemeDispatch | null>(null);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const dispatch = useMemo(() => ({ setTheme }), []);

  return (
    <ThemeStateContext value={{ theme }}>
      <ThemeDispatchContext value={dispatch}>
        {children}
      </ThemeDispatchContext>
    </ThemeStateContext>
  );
}
```

---

## 5. 高阶组件模式（HOC）

> **现状**：HOC 在 React Hooks 普及后已大幅退潮。新功能优先用自定义 Hook；仅在需要附加横切关注点（如全局鉴权拦截）或第三方库强要求时使用。

**HOC 编写规范**：
- 必须透传 ref（用 `forwardRef`）。
- 必须透传原有 Props 类型。
- 必须设置 `displayName` 以利于调试。
- **禁止** 在 render 函数中动态定义 HOC（每次渲染产生新组件类型，状态全丢）。

---

## 6. 性能优化模式

### 6.1 记忆化（Memoization）决策树

```
组件重渲染是否造成可感知的性能问题？
  ├── 否 → 不要 memo/useMemo/useCallback（保持代码简洁）
  └── 是 → 用 React DevTools Profiler 定位
            ├── 父组件频繁更新，但子组件 props 不变 → React.memo
            ├── 传给子组件的对象/数组每次新建 → useMemo
            └── 传给子组件的回调函数每次新建 → useCallback
```

### 6.2 代码分割与懒加载

```tsx
// ✅ 路由级懒加载（Umi 框架自动处理，无需手动）
// ✅ 组件级懒加载：重型组件（图表、富文本编辑器）
const RichEditor = lazy(() =>
  import('@/components/RichEditor').then(m => ({ default: m.RichEditor }))
);

function ArticleEdit() {
  const [showEditor, setShowEditor] = useState(false);
  return (
    <>
      <Button onClick={() => setShowEditor(true)}>打开编辑器</Button>
      {showEditor && (
        <Suspense fallback={<Spin />}>
          <RichEditor />
        </Suspense>
      )}
    </>
  );
}
```

### 6.3 虚拟化长列表

超过 **100 行**的列表必须虚拟化，使用 Ant Design ProTable 的 `virtual` 属性，或 `react-window`，避免 DOM 节点过多。

---

## 7. 并发模式模式 [18+]

### 7.1 useTransition：标记非紧急更新

将「慢更新」标记为 transition，让「紧急更新」（如用户输入）保持响应。

```tsx
function SearchPage() {
  const [query, setQuery]           = useState('');
  const [results, setResults]       = useState<Result[]>([]);
  const [isPending, startTransition] = useTransition();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setQuery(value);  // 紧急：立即更新输入框

    startTransition(() => {
      // 非紧急：搜索结果更新可以被打断
      setResults(searchSync(value));
    });
  }

  return (
    <>
      <input value={query} onChange={handleChange} />
      {isPending && <Spin size="small" />}
      <ResultList results={results} />
    </>
  );
}
```

### 7.2 useDeferredValue：延迟派生值

适合：将「派生的昂贵渲染」推迟，让输入层保持响应。

```tsx
function FilterableTable({ data }: { data: Row[] }) {
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);

  // filtered 使用 deferredFilter，昂贵计算可被推迟
  const filtered = useMemo(
    () => data.filter(row => row.name.includes(deferredFilter)),
    [data, deferredFilter],
  );

  const isStale = filter !== deferredFilter;

  return (
    <>
      <Input value={filter} onChange={e => setFilter(e.target.value)} />
      <div style={{ opacity: isStale ? 0.7 : 1 }}>
        <DataTable rows={filtered} />
      </div>
    </>
  );
}
```

**`useTransition` vs `useDeferredValue`**：
- 控制触发更新的代码 → `useTransition`
- 只能拿到一个值（来自 props/context） → `useDeferredValue`

---

## 8. 错误处理模式

### 8.1 Error Boundary（错误边界）

React 唯一能捕获**渲染阶段**错误的机制。每个异步区域和独立功能模块都必须有边界。

```tsx
import { ErrorBoundary } from 'react-error-boundary';

// 边界粒度建议：
// 页面级（路由切换时重置）
//   └── 功能模块级（独立可重试）
//         └── 数据请求区域级（Suspense + ErrorBoundary 配对）
```

---

## 9. 表单模式（Ant Design Pro 场景）

### 9.1 受控表单（Form + useForm）

```tsx
// ✅ AntD 表单标准模式
function UserEditForm({ userId, onSuccess }: UserEditFormProps) {
  const [form] = Form.useForm<UserFormValues>();
  // 结合异步包装执行
  const { loading, execute: submitForm } = useAsyncAction(async () => {
    const values = await form.validateFields();
    await updateUser(userId, values);
    message.success('保存成功');
    onSuccess();
  });

  return (
    <Form form={form} layout="vertical">
      <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Button type="primary" loading={loading} onClick={submitForm}>保存</Button>
    </Form>
  );
}
```

### 9.2 表单与列表联动（QueryFilter + ProTable）

标准查询模式：QueryFilter 驱动 ProTable。在 Umi 项目中通常直接通过 `<ProTable>` 的 `request` 函数结合 `actionRef` 解决。

---

## 10. 版本差异速查表

| 特性 | React 16 | React 17 | React 18 | React 19 |
|------|----------|----------|----------|----------|
| 渲染入口 | `ReactDOM.render` | `ReactDOM.render` | **`createRoot`**（必须）| `createRoot` |
| 自动批量更新 | 仅事件处理器内 | 仅事件处理器内 | **全场景自动批处理** | 全场景 |
| 并发模式 | 实验性 | 实验性 | **正式发布** | 正式 |
| `useTransition` | ❌ | ❌ | ✅ | ✅ |
| `useDeferredValue` | ❌ | ❌ | ✅ | ✅ |
| `useId` | ❌ | ❌ | ✅ | ✅ |
| Suspense 数据获取 | ❌ | ❌ | ✅（实验性） | ✅ |
| React Compiler | ❌ | ❌ | ❌ | ✅（opt-in） |

> **[17 升 18 重点]**：
> 1. `ReactDOM.render` → `createRoot`：必须修改入口文件。
> 2. 自动批处理扩展：原本在 `setTimeout` / `Promise` 里的多次 `setState` 不批处理（≤17），React 18 起自动批处理；若需退出批处理，用 `flushSync`。
> 3. 严格模式（StrictMode）在 React 18 中会对每个组件**额外调用一次** effect 的 mount/unmount。

---

## 快速模式选择指南（AI 自检）

```
需要复用 UI 结构？
  └── 使用 children 透传 / 插槽模式

组件需要加载数据和处理副作用？
  └── 拆分为 容器组件(Container) + 展示组件(Presentational)

状态管理选型？
  ├── 服务端接口缓存 → SWR / TanStack Query / useModel
  ├── 局部表单脏检查 → React Hook Form / AntD Form
  ├── 可分享/刷新不丢的视图参数 → URL Search Params
  └── 全局临时状态 → Zustand / Jotai / Context

父子强相关、共享内部状态？
  └── 复合组件模式（Compound Components）

跨 3+ 层传数据、低频变化？
  └── Context（读写分离）

数据请求瀑布流？
  └── 必须改为并行加载 (Promise.all / parallel queries)

用户输入期间的昂贵更新 [18+]？
  └── useTransition / useDeferredValue

性能瓶颈（Profiler 确认后）？
  └── React.memo + useCallback/useMemo
```