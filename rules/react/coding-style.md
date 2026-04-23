# React 编码风格（团队基线）

> 本文件在 [../common/coding-style.md](../common/coding-style.md) 的工程层约定之上，补充 React / JSX / TSX 专项规则（融合原 `rules/react-dx` 与 `rules/react-gj`）。

**适用**：本规则约束 **组件化拆解思维、组件设计模式、函数组件定义、JSX 书写、Props 与类型、状态管理、副作用、性能优化、错误处理与样式方案**。Hooks 的详细规则见 `hooks.md`，**工程目录、命名与模块边界**见 `patterns.md` 第一篇。

**版本基线**：React **18**（并发渲染、自动批量更新、`createRoot`）为主线；与 **React 17 及以下**有行为差异的条目，单独标注 `[≤17]` 与 `[18+]`。已有项目沿用仓库现状，**不**为对齐本规范强行升级框架或语言（见文末「遗留与一般兼容」）。

**栈上下文（按项目选用）**：

- **Umi + Ant Design Pro 5.x**（中后台常见）：TypeScript 严格模式；样式以 Less / CSS Modules 为主，局部可用内联样式；是否引入 Tailwind 以项目配置为准。
- **其他 React 工程**（Vite / Next / Remix 等）：样式与工具链以项目既有方案为准；目录与分层仍遵循 `patterns.md`。

### 技术栈基线（一般项目示例，非强制迁移）

| 组件 | 约束 | 说明 |
|------|------|------|
| React | 17+ / 18+ | 新项目优先 18+ |
| TypeScript | 项目启用时必须配合 | 细节见 `rules/typescript/` |
| 工程框架 | Vite / Next / Remix / Umi | 沿用项目既有框架 |
| 路由 | React Router 或框架路由 | 以项目为准 |
| 状态 / 数据 | Context、Zustand、Redux、Query 等 | **优先沿用既有方案**，不叠加新层 |
| 单测 | Vitest / Jest / `umi test` | 见 `testing.md` |

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 组件化思维 | 生成任何超过 **80 行**的 JSX 前，**必须**先拆解结构——识别独立职责区块，再逐块实现；**禁止**堆砌在单文件中。 |
| 单一职责 | 每个组件只负责**一件事**；数据获取、业务逻辑、UI 渲染三层职责**禁止**混在同一个组件中。 |
| 组件形式 | **只写函数组件**；**禁止**新建 Class 组件（Error Boundary 例外，见第 9 节）；除非项目已有历史包袱，**避免**新增 class component。 |
| Hook 调用 | **禁止**在条件、循环、嵌套函数中调用 Hook；自定义 Hook 命名**必须**以 `use` 开头。 |
| JSX 根节点 | 返回多个节点时用 `<>…</>` Fragment，**禁止**为包裹而增加无意义 `<div>`。 |
| Props 类型 | 每个组件的 Props **必须**用 `interface` 或 `type` 显式声明；**禁止** `any`，未知类型用 `unknown` 并在使用前收窄。 |
| Props 只读 | **禁止**在组件内改写 `props`；派生值用局部变量或 `useMemo`，回传父级通过回调 props。 |
| 单向数据流 | 数据从父到子通过 Props 传递；**禁止**在子组件内直接修改父级传入的 props 或引用对象；需回传时通过回调 prop（如 `onChange`）。 |
| Effect 用途 | `useEffect` 只用于与**外部系统**同步（请求、订阅、定时器、DOM）；**禁止**用它同步可在 render 中直接推导的状态。 |
| 副作用清理 | `useEffect` 里创建的订阅、定时器、事件监听**必须**在 cleanup 函数中销毁。 |
| Key | 列表渲染**必须**提供稳定唯一的 `key`；**禁止**用数组下标作 key（数据有增删/重排时）。 |
| 异步 | `useEffect` 第一参数**禁止**直接传 `async` 函数；在内部定义后再调用，或封装为自定义 Hook。 |
| TypeScript | **禁止** `as any`；类型断言须有明确理由；优先泛型与类型收窄。 |
| 初始化入口 [18+] | **必须**使用 `createRoot` / `hydrateRoot`；**禁止**沿用 `ReactDOM.render`（React 18 已废弃）。 |
| 文档 | 改动前端源码且影响重大时，按 **`ai-develop`** 维护相关目录 `ai.dev.md`（若项目要求）。 |

---

## 1. 组件化拆解思维（核心）

### 1.1 自顶向下分解页面

拿到一个页面需求，**先画结构，再写代码**。把 UI 按视觉边界与职责边界分层，再逐层实现。

```
典型中后台页面分解示例：

UserListPage（页面壳 + 数据协调）
├── PageHeader（标题 + 面包屑）
├── SearchToolbar（搜索表单 + 筛选条件）
├── UserTable（表格 + 分页）
│   └── UserActions（行内操作按钮组）
├── UserEditDrawer（编辑抽屉）
│   └── UserForm（表单）
└── DeleteConfirmModal（删除确认弹窗）
```

**分解原则：**

1. **视觉独立** → 可以框出的区块，大概率是一个组件。
2. **数据独立** → 数据来源不同的区块各自管理。
3. **逻辑独立** → 搜索逻辑、列表逻辑、表单逻辑分别归属对应组件。
4. **复用性** → 多页面用到的区块，提前规划为共享组件。

### 1.2 组件边界判断（何时拆、何时不拆）

| 信号 | 行动 |
|------|------|
| 同一组件中有**两个以上独立状态**各自驱动不同区块 | 拆子组件，各自持有各自状态 |
| JSX 超过 **80 行**或函数体超过 **120 行** | 拆子组件或提取 Hook |
| 某段 JSX 只是把 props 原封传下去 | 考虑是否真的需要中间层 |
| 同一结构在页面里出现 **≥ 2 次** | 必须抽组件，消除重复 |
| 一个组件既做数据请求又做渲染 | 拆为「容器组件 + 展示组件」 |
| 在组件内写 `renderXxx()` 函数返回 JSX | 改为独立的子组件定义 |

### 1.3 关注点分离（三层职责）

```
数据层（services/）   ──► 业务逻辑层（hooks/）  ──► UI 层（components/）
fetchUserList()          useUserList()              UserTable
createUser()             useUserForm()              UserForm
deleteUser()             useUserActions()           UserActions
```

```tsx
// ❌ 三层混在一个组件
function UserPage() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  const handleDelete = async (id) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    setUsers(prev => prev.filter(u => u.id !== id));
  };
  return (
    <table>
      {users.map(u => (
        <tr key={u.id}>
          <td>{u.name}</td>
          <td><button onClick={() => handleDelete(u.id)}>删除</button></td>
        </tr>
      ))}
    </table>
  );
}

// ✅ 三层分离
// services/user.ts ── 纯数据调用
export const getUserList = () => request<UserDTO[]>('/api/users');
export const deleteUser = (id: string) => request(`/api/users/${id}`, { method: 'DELETE' });

// hooks/useUserList.ts ── 业务逻辑
export function useUserList() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setUsers(await getUserList()); }
    finally { setLoading(false); }
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteUser(id);
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);

  useEffect(() => { load(); }, [load]);
  return { users, loading, remove, refresh: load };
}

// components/UserTable.tsx ── 纯 UI
function UserTable({ users, loading, onDelete }: UserTableProps) {
  return (
    <ProTable
      dataSource={users}
      loading={loading}
      columns={buildColumns(onDelete)}
    />
  );
}

// pages/UserList/index.tsx ── 页面协调
function UserListPage() {
  const { users, loading, remove } = useUserList();
  return <UserTable users={users} loading={loading} onDelete={remove} />;
}
```

### 1.4 组件通信模式

```
单向数据流规则：
  父 ──Props──► 子（数据向下）
  子 ──回调──► 父（事件向上）
  兄弟 ──提升State──► 共同父级协调
  深层 ──Context──► 跨多级共享（低频更新）
```

```tsx
// ✅ Props 向下 + 回调向上（标准模式）
function ParentPage() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <UserTable
      selected={selected}
      onSelectChange={setSelected}     // 回调向上
    />
  );
}

// ✅ 状态提升（兄弟组件共享状态）
function SearchPage() {
  const [keyword, setKeyword] = useState('');   // 提升到共同父级
  return (
    <>
      <SearchBar value={keyword} onChange={setKeyword} />
      <ResultList keyword={keyword} />           // 接收相同数据源
    </>
  );
}

// ✅ Context（跨层级，低频更新）
const ThemeContext = createContext<Theme>('light');
function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Layout />   {/* 任意深度子组件通过 useContext 消费 */}
    </ThemeContext.Provider>
  );
}

// ❌ 不要 prop drilling（超过 3 层透传同一数据用 Context 替代）
<A userId={id}>
  <B userId={id}>
    <C userId={id} />   // ❌ 透传过深，改用 Context 或重构
  </B>
</A>
```

---

## 2. 组件设计模式

### 2.1 容器组件 / 展示组件

```tsx
// 展示组件（Presentational）：只管渲染，props 驱动
// ✅ 无副作用、无数据请求、易于测试与复用
interface UserCardProps {
  name: string;
  avatar: string;
  role: string;
  onEdit: () => void;
}
function UserCard({ name, avatar, role, onEdit }: UserCardProps) {
  return (
    <div className={styles.card}>
      <img src={avatar} alt={name} />
      <h3>{name}</h3>
      <span>{role}</span>
      <Button onClick={onEdit}>编辑</Button>
    </div>
  );
}

// 容器组件（Container）：负责数据获取与业务逻辑，将数据喂给展示组件
function UserCardContainer({ userId }: { userId: string }) {
  const { user, loading } = useUser(userId);
  const { openEdit } = useUserActions();
  if (loading) return <UserCardSkeleton />;
  return <UserCard {...user} onEdit={() => openEdit(userId)} />;
}
```

### 2.2 复合组件模式（Compound Components）

适用于有**内在关联**的多个子组件组合（如 Tabs、Menu、Form 分组）。

```tsx
// ✅ 复合组件：父组件通过 Context 向子组件传递共享状态
interface TabsContextValue {
  activeKey: string;
  setActiveKey: (key: string) => void;
}
const TabsContext = createContext<TabsContextValue | null>(null);

function Tabs({ defaultKey, children }: { defaultKey: string; children: React.ReactNode }) {
  const [activeKey, setActiveKey] = useState(defaultKey);
  return (
    <TabsContext.Provider value={{ activeKey, setActiveKey }}>
      <div className={styles.tabs}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabItem({ tabKey, label }: { tabKey: string; label: string }) {
  const ctx = useContext(TabsContext)!;
  return (
    <button
      className={classNames({ [styles.active]: ctx.activeKey === tabKey })}
      onClick={() => ctx.setActiveKey(tabKey)}
    >
      {label}
    </button>
  );
}

function TabPanel({ tabKey, children }: { tabKey: string; children: React.ReactNode }) {
  const { activeKey } = useContext(TabsContext)!;
  return activeKey === tabKey ? <div>{children}</div> : null;
}

// 挂载子组件（静态属性方式，便于树摇和类型提示）
Tabs.Item = TabItem;
Tabs.Panel = TabPanel;

// 使用方
<Tabs defaultKey="info">
  <Tabs.Item tabKey="info" label="基本信息" />
  <Tabs.Item tabKey="logs" label="操作日志" />
  <Tabs.Panel tabKey="info"><UserInfoForm /></Tabs.Panel>
  <Tabs.Panel tabKey="logs"><UserLogList /></Tabs.Panel>
</Tabs>
```

### 2.3 受控 / 非受控组件设计

封装可复用组件时，**同时支持受控与非受控**两种使用方式。

```tsx
interface DatePickerProps {
  value?: Date | null;           // 有值 → 受控
  defaultValue?: Date | null;    // 有值 → 非受控默认值
  onChange?: (date: Date | null) => void;
}

function DatePicker({ value, defaultValue, onChange }: DatePickerProps) {
  // 内部状态仅在非受控时生效
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue ?? null);

  // 受控优先：外部传了 value 就用外部的
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const handleChange = (date: Date | null) => {
    if (!isControlled) setInternalValue(date);
    onChange?.(date);
  };

  return <input value={currentValue?.toISOString() ?? ''} onChange={…} />;
}
```

### 2.4 高阶组件（HOC）

HOC 适用于**横切关注点**（权限、埋点、Loading 包裹）；新代码优先用 Hooks，但对既有组件批量增强时 HOC 仍有价值。

```tsx
// ✅ 权限 HOC：组件级别的访问控制
function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: string,
) {
  return function PermissionGuard(props: P) {
    const { hasPermission } = useAccess();
    if (!hasPermission(permission)) return <NoPermission />;
    return <WrappedComponent {...props} />;
  };
}

const ProtectedEditor = withPermission(Editor, 'user:edit');

// ✅ HOC 命名规范：返回组件加 displayName 便于调试
PermissionGuard.displayName = `withPermission(${WrappedComponent.displayName})`;
```

### 2.5 Render Props / Children as Function

适用于**将渲染控制权交给使用方**，常见于复杂列表、虚拟滚动、拖拽等场景。

```tsx
// ✅ children as function（Render Props）
interface DataProviderProps<T> {
  url: string;
  children: (data: T | null, loading: boolean) => React.ReactNode;
}
function DataProvider<T>({ url, children }: DataProviderProps<T>) {
  const { data, loading } = useFetch<T>(url);
  return <>{children(data, loading)}</>;
}

// 使用方决定如何渲染
<DataProvider<UserDTO[]> url="/api/users">
  {(users, loading) =>
    loading ? <Skeleton /> : <UserList users={users ?? []} />
  }
</DataProvider>
```

---

## 3. 组件定义

### 3.1 函数组件形式

```tsx
// ✅ 推荐：命名函数（便于调试、调用栈清晰）
export function UserCard({ userId, onSelect }: UserCardProps) {
  return <div onClick={() => onSelect(userId)}>…</div>;
}

// ✅ 可接受：箭头函数（配合 forwardRef / memo 时常见）
const UserCard = React.memo(({ userId, onSelect }: UserCardProps) => {
  return <div onClick={() => onSelect(userId)}>…</div>;
});
UserCard.displayName = 'UserCard';   // ✅ memo/forwardRef 必须加 displayName
export default UserCard;

// ❌ 禁止：新建 Class 组件（Error Boundary 除外）
class UserCard extends React.Component { … }
```

### 3.2 文件内推荐顺序

```tsx
// 1. import（第三方 → 内部模块 → 类型，用空行分组）
import { useState, useCallback, useMemo } from 'react';
import { Button, Space } from 'antd';

import { deleteUser } from '@/services/user';
import { useUserActions } from './hooks/useUserActions';

import type { UserDTO } from '@/types/user';

// 2. 常量（枚举值、映射表等，不依赖运行时状态）
const STATUS_LABEL: Record<UserDTO['status'], string> = {
  active: '启用',
  inactive: '禁用',
};

// 3. 类型定义（Props interface / type）
interface UserCardProps {
  user: UserDTO;
  onEdit: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
}

// 4. 主组件
export function UserCard({ user, onEdit, onDelete }: UserCardProps) {
  // 4a. Hooks（顺序见 hooks.md）
  const [deleting, setDeleting] = useState(false);

  // 4b. 事件处理（命名以 handle 开头）
  const handleDelete = useCallback(async () => {
    setDeleting(true);
    try { await onDelete(user.id); }
    finally { setDeleting(false); }
  }, [onDelete, user.id]);

  // 4c. 派生值（useMemo 或直接计算）
  const statusLabel = STATUS_LABEL[user.status];

  // 4d. JSX
  return (
    <div className={styles.card}>
      <span>{user.name}</span>
      <span>{statusLabel}</span>
      <Space>
        <Button onClick={() => onEdit(user.id)}>编辑</Button>
        <Button danger loading={deleting} onClick={handleDelete}>删除</Button>
      </Space>
    </div>
  );
}

// 5. 同文件辅助子组件（仅该文件使用的小组件）
function UserAvatar({ url, name }: { url: string; name: string }) {
  return <img src={url} alt={name} className={styles.avatar} />;
}
```

### 3.3 组件拆分阈值

| 度量 | 阈值 | 行动 |
|------|------|------|
| JSX 行数 | > 80 行 | 拆子组件 |
| 组件函数体行数 | > 120 行 | 拆子组件 + 提取 Hook |
| useState 数量 | > 4 个独立状态 | 考虑 `useReducer` 或提取 Hook |
| 职责数量 | > 2 项 | 必须拆 |
| 重复出现 | ≥ 2 次 | 必须抽组件 |

---

## 4. JSX 书写规范

### 4.1 基本规则

```tsx
// ✅ 多属性时每个属性独占一行，闭合标签与开标签对齐
<Button
  type="primary"
  loading={loading}
  onClick={handleSubmit}
>
  提交
</Button>

// ✅ 单属性或行短时可以内联
<Button type="link">取消</Button>

// ✅ 自闭合标签无子节点时加 /
<Input ref={inputRef} />

// ❌ 禁止 class，须用 className
<div class="container">…</div>    // 错误
<div className="container">…</div> // 正确
```

### 4.2 Fragment 与根节点

```tsx
// ✅ 多节点用 Fragment，避免引入无意义 div
return (
  <>
    <Header />
    <Main />
    <Footer />
  </>
);

// ✅ 需要 key 时用显式 Fragment
return items.map((item) => (
  <Fragment key={item.id}>
    <dt>{item.label}</dt>
    <dd>{item.value}</dd>
  </Fragment>
));
```

### 4.3 条件渲染

```tsx
// ✅ 短路运算符（值必须是 boolean）
{isLoggedIn && <UserMenu />}

// ❌ 数字短路陷阱（0 会渲染为 "0"）
{count && <List />}           // 当 count=0 时渲染 "0"
{count > 0 && <List />}       // ✅ 正确

// ✅ 三元（两个分支都有内容）
{isLoading ? <Skeleton /> : <Content />}

// ✅ 多分支：提前 return 或独立变量，禁止嵌套三元
let content: React.ReactNode;
if (isLoading)      content = <Skeleton />;
else if (isError)   content = <ErrorState error={error} />;
else if (!data)     content = <EmptyState />;
else                content = <DataView data={data} />;
return <div className={styles.body}>{content}</div>;
```

### 4.4 列表渲染

```tsx
// ✅ key 从数据唯一标识取
{users.map((user) => (
  <UserCard key={user.id} user={user} />
))}

// ❌ 禁止以下情况用 index 作 key（增删/重排时状态错位）
{users.map((_, i) => <UserCard key={i} … />)}
```

### 4.5 事件处理

```tsx
// ✅ 处理函数命名以 handle 开头；prop 以 on 开头
const handleSubmit = (e: React.FormEvent) => { … };
<Form onSubmit={handleSubmit} />

// ✅ 需要传参时用箭头包裹；频繁渲染时提取 useCallback
<Button onClick={() => handleDelete(item.id)}>删除</Button>
```

---

## 5. Props 与 TypeScript

### 5.1 Props 类型声明

```tsx
// ✅ 推荐 interface（扩展性强）
interface TableToolbarProps {
  title: string;
  selectedCount: number;
  onExport: () => void;
  onDelete: (ids: string[]) => Promise<void>;  // 异步回调明确返回 Promise
  extra?: React.ReactNode;                      // 可选插槽
}
```

### 5.2 常见 Props 模式

```tsx
// ✅ children 用 React.ReactNode
interface CardProps { children: React.ReactNode; }

// ✅ 样式透传（组件库标准做法）
interface ContainerProps {
  className?: string;
  style?: React.CSSProperties;
}

// ✅ 扩展原生元素属性（避免手动重复声明）
interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
}

// ✅ 泛型组件（通用列表、选择器等）
interface SelectProps<T> {
  options: T[];
  value: T | null;
  getLabel: (item: T) => string;
  getValue: (item: T) => string;
  onChange: (item: T) => void;
}
function Select<T>({ options, value, getLabel, getValue, onChange }: SelectProps<T>) {
  // …
}

// ✅ 辨别联合类型（互斥 prop）
type AlertProps =
  | { type: 'success'; message: string }
  | { type: 'error'; message: string; error?: Error };
```

### 5.3 Props 禁忌

```tsx
// ❌ 禁止
interface BadProps {
  data: any;              // 用具体类型或 unknown + 收窄
  onClick: Function;      // 用 () => void 或具体签名
  config: object;         // 用具体结构类型
  children: JSX.Element;  // 改用 React.ReactNode（更宽松）
}
```

---

## 6. 状态管理

### 6.1 状态选型

| 场景 | 推荐方案 |
|------|----------|
| 组件本地 UI 状态（loading、visible、form value） | `useState` |
| 多字段联动、复杂状态机 | `useReducer` |
| 跨多层级共享的低频状态 | `Context` + `useContext` |
| 全局状态（用户信息、权限、主题） | `useModel`（Umi）/ 状态库 |
| 服务端数据 + 缓存 | SWR / React Query / `useModel` |
| 高频更新（动画、鼠标位置） | `useRef` + 原生事件（绕过 React 渲染） |

### 6.2 useState 要点

```tsx
// ✅ 惰性初始化（计算昂贵时）
const [state, setState] = useState(() => expensiveCompute());

// ✅ 函数式更新（依赖前值时，避免过期闭包）
setCount((prev) => prev + 1);

// ✅ 对象状态局部更新
setForm((prev) => ({ ...prev, name: value }));

// ❌ 不要为派生值建 state（可计算的不存）
// 改用 useMemo 或渲染中直接计算
const fullName = `${firstName} ${lastName}`; // ✅ 直接计算
```

### 6.3 受控与非受控

```tsx
// ✅ 受控（表单场景推荐）
const [value, setValue] = useState('');
<Input value={value} onChange={(e) => setValue(e.target.value)} />

// ✅ 非受控（直接操作 DOM）
const inputRef = useRef<HTMLInputElement>(null);
<input ref={inputRef} defaultValue="initial" />

// ❌ 禁止同时提供 value 和 defaultValue
```

### 6.4 React-Redux 与 Redux Toolkit (RTK)

当项目引入 Redux 作为全局状态管理时，**必须**使用 Redux Toolkit（RTK），严禁编写传统 Redux（手写 Switch-Case、Action Types、原生 `createStore`）。

```tsx
// ❌ 禁止：传统原生 Redux 写法（繁琐且易出错）
const SET_USER = 'SET_USER';
function userReducer(state = {}, action) {
  switch (action.type) { /* ... */ }
}

// ✅ 推荐：使用 RTK createSlice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  name: string;
  isLogin: boolean;
}

const initialState: UserState = { name: '', isLogin: false };

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<string>) {
      // ✅ RTK 内置 Immer，可直接按可变对象语法修改 state
      state.name = action.payload; 
      state.isLogin = true;
    },
    logout(state) {
      state.name = '';
      state.isLogin = false;
    }
  }
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;
```

**强类型 Hooks 约束**：
在组件中使用 Redux 状态时，**必须**使用提前封装好类型的自定义 Hooks（如 `useAppDispatch` / `useAppSelector`），**禁止**在业务组件中直接引入原生的 `useDispatch` 与 `useSelector`。

```tsx
// store/hooks.ts ── 封装带类型的 Hooks
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './index';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// components/UserBadge.tsx ── 业务组件内使用
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/userSlice';

function UserBadge() {
  // ✅ 状态拥有完整自动类型推断，无需手动声明
  const { name, isLogin } = useAppSelector(state => state.user); 
  const dispatch = useAppDispatch(); // ✅ 自动推断带 Thunk 等中间件的派发类型

  if (!isLogin) return <LoginButton />;
  return <div onClick={() => dispatch(logout())}>登出 {name}</div>;
}
```

---

## 7. 副作用与生命周期

### 7.1 useEffect 基本准则

```tsx
// ✅ 异步 Effect：内部定义再调用 + 竞态取消
useEffect(() => {
  let cancelled = false;

  async function load() {
    const result = await fetchUser(userId);
    if (!cancelled) setUser(result);
  }

  load();
  return () => { cancelled = true; };
}, [userId]);

// ❌ 禁止直接传 async（返回 Promise 而非 cleanup）
useEffect(async () => { … }, []);
```

### 7.2 Strict Mode 双调用 [18+]

React 18 开发模式下 Effect 会执行两次（mount → unmount → mount），验证 cleanup 正确性。

```tsx
// ✅ 确保 cleanup 彻底
useEffect(() => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}, []);
```

### 7.3 避免常见 Effect 误用

```tsx
// ❌ 不要在 Effect 里设置可直接计算的派生状态
useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
const fullName = `${firstName} ${lastName}`; // ✅ 直接计算

// ❌ 不要在 Effect 里通知父级（应在事件处理中调用）
useEffect(() => { onChange(value); }, [value]);
```

---

## 8. 性能优化

### 8.1 memo / useCallback / useMemo

```tsx
// ✅ React.memo：子组件 props 稳定，但父级频繁重渲染
const UserCard = React.memo(function UserCard({ user }: UserCardProps) {
  return <div>{user.name}</div>;
});

// ✅ useCallback：传给 memo 子组件的函数 prop
const handleDelete = useCallback((id: string) => deleteUser(id), []);

// ✅ useMemo：计算明显昂贵的派生值
const filteredList = useMemo(
  () => items.filter((i) => i.status === filter),
  [items, filter],
);

// ❌ 禁止对所有函数/值默认套优化 API
// 先用 React DevTools Profiler 定位瓶颈，按需添加
```

### 8.2 代码分割

```tsx
// ✅ 路由级懒加载
const Dashboard = React.lazy(() => import('./pages/Dashboard'));

function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
```

### 8.3 并发特性 [18+]

```tsx
// ✅ useTransition：非紧急更新标记，保持输入响应
const [isPending, startTransition] = useTransition();
const handleSearch = (value: string) => {
  setInputValue(value);               // 紧急：立即更新输入框
  startTransition(() => setQuery(value)); // 非紧急：延迟渲染结果
};

// ✅ useDeferredValue：延迟开销大的子树
const deferredQuery = useDeferredValue(query);

// [≤17] 无并发 API，改用 debounce 降频
```

---

## 9. 错误处理

### 9.1 Error Boundary（类组件例外）

```tsx
// ✅ 唯一合理新建 Class 组件的场景
class ErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportError(error, info);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// ✅ 关键区块包裹（图表、异步列表等）
<ErrorBoundary fallback={<BlockError />}>
  <DashboardChart />
</ErrorBoundary>
```

### 9.2 异步错误处理

```tsx
// ✅ 统一 try/catch，错误状态显式管理
const handleSubmit = async () => {
  try {
    setLoading(true);
    await submitForm(values);
    message.success('提交成功');
  } catch (err) {
    message.error('提交失败，请稍后重试');
  } finally {
    setLoading(false);
  }
};
```

---

## 10. 数据获取

### 10.1 服务层封装

```tsx
// ✅ 组件不直接调用 fetch/axios，通过 services 层
// services/user.ts
export const getUserList = (params: UserQuery) =>
  request<PageResult<UserDTO>>('/api/users', { params });

// ✅ 组件层通过 Hook 获取数据，不关心请求细节
function UserListPage() {
  const { users, loading, refresh } = useUserList();
  return <UserTable users={users} loading={loading} onRefresh={refresh} />;
}
```

### 10.2 Suspense 数据获取 [18+]

```tsx
// ✅ 配合 SWR / React Query 的 suspense 模式
<Suspense fallback={<UserSkeleton />}>
  <UserDetail userId={userId} />
</Suspense>

// [≤17] 仅支持 React.lazy 代码分割，不建议手写 Suspense 数据获取
```

---

## 11. Ant Design Pro 组件规范

### 11.1 ProTable 约定

```tsx
// ✅ 列定义提取为常量，搭配 useMemo 避免每次渲染重建
const columns: ProColumns<UserDTO>[] = useMemo(() => [
  { title: '姓名', dataIndex: 'name', width: 120 },
  { title: '状态', dataIndex: 'status', valueEnum: USER_STATUS_ENUM },
  {
    title: '操作',
    key: 'action',
    render: (_, record) => (
      <Space>
        <a onClick={() => handleEdit(record)}>编辑</a>
        <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
          <a>删除</a>
        </Popconfirm>
      </Space>
    ),
  },
], [handleEdit, handleDelete]);

// ✅ actionRef 命令式刷新
const actionRef = useRef<ActionType>(null);
// actionRef.current?.reload();
```

### 11.2 ProForm 约定

```tsx
// ✅ 受控模式 + 异步提交
<ProForm
  initialValues={initialValues}
  onFinish={async (values) => {
    await submitForm(values);
    return true;   // 返回 true → ProForm 自动重置
  }}
>
  <ProFormText name="name" label="姓名" rules={[{ required: true }]} />
</ProForm>
```

### 11.3 权限与国际化

```tsx
// ✅ 权限通过 Access 组件，不硬编码角色字符串
const { canEdit } = useAccess();
<Access accessible={canEdit}><Button>编辑</Button></Access>

// ✅ 文案通过 useIntl（若启用 i18n）
const { formatMessage } = useIntl();
const title = formatMessage({ id: 'pages.user.title' });
```

---

## 12. 样式规范

### 12.1 样式方案优先级

| 场景 | 方案 |
|------|------|
| 组件私有样式 | CSS Modules（`index.module.less`）或 Less 模块 |
| 主题变量 / 色板 / 间距 | Ant Design Token，通过 `ConfigProvider` 注入 |
| 动态样式（值来自 JS） | 内联 `style`（限于 class 无法表达的动态值） |
| 全局重置 / 覆盖第三方 | `src/global.less`，仅此一处 |
| **禁止** | 全局裸选择器写在非 `global.less` 文件中；随意使用 `!important` |

```tsx
// ✅ CSS Modules
import styles from './index.module.less';
<div className={styles.container}>…</div>

// ✅ 条件类名
import classNames from 'classnames';
<div className={classNames(styles.btn, { [styles.active]: isActive })}>…</div>

// ✅ 动态内联（仅无法用 class 表达时）
<div style={{ width: `${progress}%` }}>…</div>

// ❌ 大量静态样式内联
<div style={{ display: 'flex', alignItems: 'center', padding: '16px 24px' }}>…</div>
```

---

## 13. React 18 vs React 17 关键差异速查

| 维度 | React ≤17 | React 18+ |
|------|-----------|-----------|
| **渲染入口** | `ReactDOM.render(<App />, el)` | `createRoot(el).render(<App />)`，旧 API 已废弃 |
| **自动批量更新** | 仅 React 事件处理内批量；`setTimeout`/`Promise` 各自触发渲染 | **全场景**自动批量；退出批量用 `flushSync` |
| **Strict Mode** | Effect 执行一次（mount） | 开发模式 Effect 执行两次（mount→unmount→mount），验证 cleanup |
| **Suspense 数据** | 仅 `React.lazy` 代码分割 | 配合框架/SWR/React Query 可用于数据获取 |
| **并发特性** | 无 | `useTransition`、`useDeferredValue`、`startTransition` |
| **新 Hooks** | — | `useId`、`useTransition`、`useDeferredValue`、`useSyncExternalStore` |
| **SSR 流式渲染** | `renderToNodeStream`（已废弃） | `renderToPipeableStream`（Node）/ `renderToReadableStream`（Edge） |
| **组件返回 undefined** | 报错 | 允许（与 `null` 等价） |

```tsx
// ❌ React 17 写法（18 中废弃）
ReactDOM.render(<App />, document.getElementById('root'));

// ✅ React 18 写法
createRoot(document.getElementById('root')!).render(<App />);

// ✅ flushSync 退出自动批量（极少使用）
import { flushSync } from 'react-dom';
flushSync(() => setCount(1));  // 此行之后 DOM 已同步更新
```

---

## 14. 要与不要

### 要做

- **先拆解结构再写代码**：面对复杂页面，先画出组件树，识别职责边界，再逐块实现。
- **三层分离**：数据请求在 `services/`，业务逻辑在 `hooks/`，UI 渲染在 `components/`。
- **单向数据流**：数据向下（Props），事件向上（回调），状态提升到最近公共父级。
- **函数组件 + Hooks**：所有新组件使用函数组件；复用逻辑抽为自定义 Hook。
- **类型安全**：Props、state、服务返回值均有类型；回调明确区分同步 / 异步。
- **单一数据源**：派生状态不重复存，用 `useMemo` 或直接计算。
- **语义化标签**：`<header>`、`<main>`、`<nav>`、`<section>`、`<article>`、`<footer>`。
- **Error Boundary 兜底**：图表、异步列表等关键区块加兜底。

### 不要做

- **不要**在没有拆解前就往单文件堆超过 120 行的逻辑。
- **不要**将数据请求、业务逻辑、UI 渲染三者混在同一组件。
- **不要**新建 Class 组件（Error Boundary 除外）。
- **不要**用数组下标作列表 `key`（有增删/重排时）。
- **不要**在 `useEffect` 依赖数组里注释绕过 `exhaustive-deps`。
- **不要**在 Effect 里设置可直接计算的派生状态。
- **不要**prop drilling 超过 3 层（改用 Context 或重构组件树）。
- **不要**将 Context 用于高频更新状态（大面积重渲染）。
- **不要**在 React 18 项目中继续用 `ReactDOM.render`。
- **不要**将组件命名为小写（JSX 中小写视为 HTML 元素）。

---

## 15. 遗留项目与一般兼容

- 对 React 17、Umi、Ant Design 旧项目或 JavaScript 项目，优先沿用仓库既有组件写法、文件命名、状态管理与请求层组织。
- 不为对齐本规则强行把 JS 迁到 TS、把 Jest 迁到 Vitest、或整体替换路由与数据层。
- review 时优先关注 **Props / 状态 / Effect / 请求 / 可访问性** 是否正确，而不是与现代模板逐项逐字比对。

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/typescript/` 或业务方最新书面配置冲突，以**项目侧**为准。Hooks 使用细则见 `hooks.md`，工程目录与分层见 `patterns.md` 第一篇。

### 参考

- [../common/coding-style.md](../common/coding-style.md)
- [patterns.md](./patterns.md)
- [testing.md](./testing.md)
- [../common/ai-develop.md](../common/ai-develop.md)
