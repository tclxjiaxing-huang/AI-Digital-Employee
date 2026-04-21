# React Hooks 规范

> 融合原 `rules/react-dx`（Umi/分层详解）与 `rules/react-gj`（lint/review/单测衔接）要点。  
> 本文件中的 **hooks** 专指 React 代码中的 Hooks（`useState`、`useEffect`、自定义 `useXxx`）。工具/流程层 Git hooks、IDE hooks 等归 [../common/hooks.md](../common/hooks.md) 管理。

**适用**：本规则约束 **Hook 的分层架构设计、组合模式、调用顺序、依赖管理、性能边界与自定义 Hook 的封装规范**，不重复组件整体写法（见 `coding-style.md`）与工程目录（见 `patterns.md` 第一篇）。

**版本基线**：React **18**（并发特性、自动批量更新、新 Hooks）为主线；差异条目单独标注 `[≤17]` 与 `[18+]`。已有项目按仓库现状落地，不为对齐本规范强行升级。

**栈上下文**：**Umi + Ant Design Pro** 场景下，状态层以 **`useModel`**（`@umijs/plugin-model`）和 **dva** 为主；组件内状态优先 `useState` / `useReducer`，全局状态经 `useModel` 接入。其他工程以项目既有 Context / store / Query 为准。

### 推荐能力基线（一般项目）

| 能力 | 首选 Hook / 方案 | 典型用途 |
|------|------------------|----------|
| 简单局部态 | `useState` | 开关、输入、轻量筛选 |
| 复杂状态流 | `useReducer` | 多字段联动、动作语义明确 |
| 稳定引用 / DOM | `useRef` | DOM、计时器 ID、非渲染驱动可变值 |
| 外部系统同步 | `useEffect` | 请求、订阅、定时器、监听 |
| 跨层共享 | `useContext` / 外部 store | 主题、权限、用户信息 |
| 性能 | `useMemo` / `useCallback` | 昂贵计算、稳定回调、明确受益边界 |
| 并发 [18+] | `useTransition` / `useDeferredValue` | 非紧急更新、输入流畅性 |
| 服务端状态 | Query Hook / 项目数据层 | 缓存、失效、重试 |

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| 逻辑分层 | 自定义 Hook 是「逻辑组件」；**禁止**将数据请求、业务逻辑、UI 状态三类职责混写在单个 Hook 中，应按职责分层组合。 |
| 选型 | 简单局部状态优先 `useState`；存在清晰动作语义或多字段联动时再用 `useReducer`。**禁止**写「上帝 Hook」包揽整页。 |
| 调用位置 | Hooks **只能**在函数组件或自定义 Hook 的**顶层**调用；**禁止**在条件、循环、嵌套函数或事件回调内调用。 |
| Context | Context 只承载跨层级共享；**禁止**把页面私有临时态默认升级到 Context 或全局 store。 |
| Ref | `useRef` 用于稳定引用、DOM 与逃逸值；**禁止**把本该触发渲染的状态塞进 `ref` 偷偷维护。 |
| 依赖数组 | `useEffect` / `useMemo` / `useCallback` 的依赖数组**必须完整声明**所有闭包变量；**禁止**用 `// eslint-disable` 跳过 exhaustive-deps（确有必要时需附注明确理由）。 |
| 副作用清理 | `useEffect` 中创建的订阅、定时器、事件监听**必须**在 cleanup 函数中销毁。 |
| 过度优化 | **禁止**对所有函数默认套 `useCallback`、对所有值默认套 `useMemo`；先用 React DevTools Profiler 定位瓶颈，再按需使用。 |
| 异步 | **禁止**将 `async` 函数直接作为 `useEffect` 的第一个参数；在内部定义后再调用，或封装为自定义 Hook。 |
| 自定义 Hook 命名 | 文件名与导出名**必须**以 `use` 开头（如 `useTableData.ts` → `export function useTableData`）；不含 Hook 的纯工具函数放 `utils/`，不加 `use` 前缀。 |
| TypeScript | **禁止** `any`；state 类型、ref 类型、泛型参数必须显式声明或可推断。 |
| 测试 | 公共 Hook 或高风险 Hook 改动后，**至少**补最小行为测试；不要只改实现不验证契约。 |

---

## 1. 逻辑层分层架构（核心）

### 1.1 Hooks 是「逻辑组件」

把自定义 Hook 理解为**无 UI 的组件**：它有自己的状态、副作用、生命周期，可以被组合、被测试、被复用。同一个组件树的**数据层、业务层、UI 层**在 Hook 这里有对应分工：

```
组件树职责分层：

services/       ── 纯数据调用（HTTP / WebSocket / LocalStorage）
    ↓
hooks/          ── 逻辑层：组合 services + 管理状态 + 封装副作用
  ├── 原语层（primitive）：对内置 Hook 的薄封装（useDebounce、useLocalStorage）
  ├── 领域层（domain）：   业务逻辑单元（useUserList、useOrderForm）
  └── 页面层（page）：     页面级编排（useUserListPage = useUserList + useUserActions）
    ↓
components/     ── 纯 UI：接收 props，返回 JSX，不含业务逻辑
```

### 1.2 Hook 分层示例

```tsx
// ── 原语层（primitive）：无业务，可跨项目复用 ──────────────────
// hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// hooks/useToggle.ts
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle  = useCallback(() => setOn(v => !v), []);
  const setTrue  = useCallback(() => setOn(true),  []);
  const setFalse = useCallback(() => setOn(false), []);
  return { on, toggle, setTrue, setFalse };
}


// ── 领域层（domain）：封装单一业务逻辑 ───────────────────────
// hooks/useUserList.ts
export function useUserList(initialParams?: Partial<UserQuery>) {
  const [params, setParams]   = useState<UserQuery>({ page: 1, pageSize: 20, ...initialParams });
  const [list,   setList]     = useState<UserDTO[]>([]);
  const [total,  setTotal]    = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (query: UserQuery) => {
    setLoading(true);
    try {
      const res = await getUserList(query);   // 来自 services/user.ts
      setList(res.list);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(params); }, [load, params]);

  const refresh = useCallback(() => load(params), [load, params]);
  const changePage = useCallback((page: number, pageSize: number) => {
    setParams(prev => ({ ...prev, page, pageSize }));
  }, []);

  return { list, total, loading, params, refresh, changePage };
}

// hooks/useUserActions.ts
export function useUserActions(onSuccess: () => void) {
  const [submitting, setSubmitting] = useState(false);

  const remove = useCallback(async (id: string) => {
    setSubmitting(true);
    try {
      await deleteUser(id);
      message.success('删除成功');
      onSuccess();
    } finally {
      setSubmitting(false);
    }
  }, [onSuccess]);

  const update = useCallback(async (id: string, data: Partial<UserDTO>) => {
    setSubmitting(true);
    try {
      await updateUser(id, data);
      message.success('更新成功');
      onSuccess();
    } finally {
      setSubmitting(false);
    }
  }, [onSuccess]);

  return { submitting, remove, update };
}


// ── 页面层（page）：编排多个领域 Hook ────────────────────────
// pages/UserList/hooks/useUserListPage.ts
export function useUserListPage() {
  const listHook    = useUserList();
  const actionsHook = useUserActions(listHook.refresh);  // 操作成功后刷新列表

  const { on: drawerOpen, setTrue: openDrawer, setFalse: closeDrawer } = useToggle();
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleEdit = useCallback((id: string) => {
    setEditingId(id);
    openDrawer();
  }, [openDrawer]);

  const handleClose = useCallback(() => {
    setEditingId(null);
    closeDrawer();
  }, [closeDrawer]);

  return {
    ...listHook,
    ...actionsHook,
    drawerOpen,
    editingId,
    handleEdit,
    handleClose,
  };
}


// ── 页面组件：只调用页面层 Hook，不直接写业务逻辑 ─────────────
// pages/UserList/index.tsx
function UserListPage() {
  const {
    list, total, loading, params,
    refresh, changePage,
    remove, submitting,
    drawerOpen, editingId, handleEdit, handleClose,
  } = useUserListPage();   // ✅ 所有逻辑收敛在 Hook 内

  return (
    <>
      <UserTable
        data={list} total={total} loading={loading}
        params={params} onPageChange={changePage}
        onEdit={handleEdit} onDelete={remove}
      />
      <UserEditDrawer
        open={drawerOpen} userId={editingId}
        onClose={handleClose} onSuccess={refresh}
      />
    </>
  );
}
```

### 1.3 Hook 分层决策

| 问题 | 归属层 |
|------|--------|
| 这个逻辑与任何业务无关（防抖、节流、媒体查询）？ | 原语层 `hooks/` |
| 这个逻辑只与一个业务实体有关（用户、订单、权限）？ | 领域层 `hooks/` 或 `pages/<Page>/hooks/` |
| 这个逻辑协调多个领域 Hook，服务于单个页面？ | 页面层 `pages/<Page>/hooks/` |
| 多个页面都需要这段编排逻辑？ | 提升为领域层 `hooks/`，传参区分场景 |

### 1.4 Hook 组合原则

```tsx
// ✅ 小 Hook 组合为大 Hook（像乐高积木）
export function useSearchableList<T>(
  fetcher: (params: SearchParams) => Promise<PageResult<T>>,
) {
  const debouncedKeyword = useDebounce(keyword, 300);  // 复用原语层
  const list = usePagedList(fetcher, { keyword: debouncedKeyword });  // 复用领域层
  return { ...list, keyword, setKeyword };
}

// ❌ 一个 Hook 包揽所有（难以测试、难以复用、难以维护）
export function useEverything() {
  // 防抖 + 分页 + 权限 + 表单 + 弹窗 + 下载 … 全在这里
}
```

---

## 2. Hooks 调用规范

### 2.1 组件内调用顺序

```tsx
function UserDetailPage({ userId }: { userId: string }) {
  // ① Context / 全局状态（最先读取，后续逻辑可能依赖）
  const { initialState } = useModel('@@initialState');

  // ② Ref（不触发渲染，顺序无所谓，但统一放前面）
  const tableRef = useRef<ActionType>(null);

  // ③ 原语状态（组件私有 UI 状态）
  const [keyword, setKeyword] = useState('');
  const { on: modalOpen, setTrue: openModal, setFalse: closeModal } = useToggle();

  // ④ 派生 / 计算值（useMemo）
  const columns = useMemo(() => buildColumns(userId), [userId]);

  // ⑤ 领域 / 页面层 Hook（数据与业务逻辑）
  const { list, loading, refresh } = useUserList({ userId });

  // ⑥ 事件回调（useCallback，依赖上方状态/函数）
  const handleSearch = useCallback((kw: string) => {
    setKeyword(kw);
    refresh();
  }, [refresh]);

  // ⑦ 副作用（useEffect，依赖上方所有值）
  useEffect(() => {
    document.title = `用户详情 - ${userId}`;
    return () => { document.title = '管理后台'; };
  }, [userId]);

  // ⑧ 渲染
  return <div />;
}
```

### 2.2 Hook 选型决策树

```
需要存储值？
├── 影响渲染 ──► useState / useReducer
└── 不影响渲染（DOM 节点、定时器 ID、最新回调）──► useRef

需要跨组件共享？
├── 父子 ──────────────► props / 回调
├── 局部跨层级（低频）──► Context + useContext
└── 全局（跨页面）────► useModel（Umi）/ 状态库

有副作用？
├── paint 之前同步读/写 DOM ──► useLayoutEffect（谨慎）
└── 绝大多数情况 ────────────► useEffect

性能优化？
├── 缓存昂贵计算结果 ────────────► useMemo
├── 稳定函数引用（传给优化子组件）─► useCallback
├── 非阻塞更新 [18+] ──────────► useTransition / useDeferredValue
└── 默认无需优化，先 Profiler 确认
```

---

## 3. State Hooks

### 3.1 useState

```tsx
// ✅ 惰性初始化（计算昂贵时传函数）
const [list, setList] = useState<Item[]>(() => parseFromCache());

// ✅ 函数式更新（依赖前值时，避免并发模式下闭包捕获旧值）
setCount(prev => prev + 1);

// ❌ 直接依赖变量（并发模式下可能丢更新）
setCount(count + 1);

// ✅ 对象 state 不可变更新
setForm(prev => ({ ...prev, name: 'new' }));

// ❌ 直接 mutate
form.name = 'new'; setForm(form);
```

**React 18 自动批量更新 [18+]**：`setTimeout`、`Promise`、原生事件内的多次 `setState` 自动合并为一次渲染；若必须强制同步，用 `flushSync`。

```tsx
// [18+] setTimeout 内自动批量（只触发一次渲染）
setTimeout(() => { setA(1); setB(2); }, 0);

// [≤17] 需手动批量
import { unstable_batchedUpdates } from 'react-dom';
unstable_batchedUpdates(() => { setA(1); setB(2); });

// ✅ [18+] 退出自动批量（极少情况）
import { flushSync } from 'react-dom';
flushSync(() => setCount(1));  // 此行之后 DOM 已同步更新
```

### 3.2 useReducer

多字段联动、多种 action 类型时，`useReducer` 比多个 `useState` 更结构化、更易测试：

```tsx
// ✅ 将 state 与 action 类型集中定义
type State = { loading: boolean; data: Item[]; error: string | null };
type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Item[] }
  | { type: 'FETCH_ERROR';   payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':   return { ...state, loading: true,  error: null };
    case 'FETCH_SUCCESS': return { loading: false, data: action.payload, error: null };
    case 'FETCH_ERROR':   return { ...state, loading: false, error: action.payload };
    default:              return state;
  }
}

const [state, dispatch] = useReducer(reducer, { loading: false, data: [], error: null });

// ✅ dispatch 引用永远稳定，无需加入任何依赖数组
const load = useCallback(async () => {
  dispatch({ type: 'FETCH_START' });
  try {
    const data = await fetchList();
    dispatch({ type: 'FETCH_SUCCESS', payload: data });
  } catch (e) {
    dispatch({ type: 'FETCH_ERROR', payload: (e as Error).message });
  }
}, []);  // dispatch 不需要出现在依赖数组
```

**何时选 useReducer vs useState**：

| 场景 | 选型 |
|------|------|
| 单个独立值 | `useState` |
| 2-3 个相关字段，无复杂联动 | `useState`（各自独立） |
| 多字段强联动、多种操作类型 | `useReducer` |
| 状态转换逻辑复杂（需要单测） | `useReducer`（reducer 可单独测试） |

---

## 4. Context Hooks

### 4.1 useContext 设计原则

```tsx
// ✅ Context + 自定义 Hook 封装（消费方无需关心 Context 本体）
interface ThemeContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { on: isDark, toggle } = useToggle(false);
  const value = useMemo(
    () => ({ theme: isDark ? 'dark' : 'light', toggleTheme: toggle } as ThemeContextValue),
    [isDark, toggle],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// ✅ 封装为自定义 Hook，消费方无需 import Context 本体
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme 必须在 ThemeProvider 内使用');
  return ctx;
}
```

### 4.2 Context 性能优化

`useContext` 在 Context value 变化时重渲染所有消费者。高频更新时需拆分：

```tsx
// ✅ 按更新频率拆分 Context（数据与操作分开）
const UserStateContext   = createContext<UserState | null>(null);
const UserActionsContext = createContext<UserActions | null>(null);

function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState>(initialUser);

  // actions 引用永远稳定，不会触发消费 actions 的组件重渲染
  const actions = useMemo<UserActions>(() => ({
    update: (data) => setUser(prev => ({ ...prev, ...data })),
    logout: () => setUser(initialUser),
  }), []);

  return (
    <UserStateContext.Provider value={user}>
      <UserActionsContext.Provider value={actions}>
        {children}
      </UserActionsContext.Provider>
    </UserStateContext.Provider>
  );
}

// 消费方只订阅需要的部分，无关 Context 变化不重渲染
export const useUserState   = () => useContext(UserStateContext)!;
export const useUserActions = () => useContext(UserActionsContext)!;
```

### 4.3 Ant Design Pro useModel

```tsx
// src/models/useUserInfo.ts — 按业务域独立文件
export default function useUserInfo() {
  const [userInfo, setUserInfo] = useState<API.CurrentUser>();
  const fetchCurrent = useCallback(async () => {
    const res = await getCurrentUser();  // 来自 services/
    setUserInfo(res);
  }, []);
  return { userInfo, setUserInfo, fetchCurrent };
}

// 消费：第二个参数为选择器，只订阅需要的字段（避免无关更新触发重渲染）
const { userInfo } = useModel('useUserInfo', (m) => ({ userInfo: m.userInfo }));

// @@initialState：读取全局初始数据
const { initialState, setInitialState } = useModel('@@initialState');
```

> **约定**：model 文件只管理状态与暴露操作，接口调用统一在 `src/services/` 中；**禁止**在 model 文件中直接写 `fetch` / `axios`。

---

## 5. Ref Hooks

### 5.1 useRef 三种用途

```tsx
// ① DOM 节点引用（访问前必须判空）
const inputRef = useRef<HTMLInputElement>(null);
const focus = () => inputRef.current?.focus();

// ② 保存不触发渲染的可变值（定时器 ID、计数器、标志位）
const timerRef = useRef<ReturnType<typeof setTimeout>>();
useEffect(() => {
  timerRef.current = setTimeout(cb, 1000);
  return () => clearTimeout(timerRef.current);
}, [cb]);

// ③ 稳定 ref 模式：在 Effect/回调中读取最新 props/state，不需要重建依赖
const onSuccessRef = useRef(onSuccess);
useEffect(() => { onSuccessRef.current = onSuccess; }); // 每次渲染同步，无依赖
// 在异步回调中用 onSuccessRef.current() 始终是最新值
```

### 5.2 useImperativeHandle

仅在父组件确实需要命令式调用子组件方法时使用：

```tsx
// [≤18] 配合 forwardRef
const SearchInput = forwardRef<{ clear: () => void; focus: () => void }, Props>(
  ({ placeholder }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
      clear:  () => { if (inputRef.current) inputRef.current.value = ''; },
      focus:  () => inputRef.current?.focus(),
    }), []);  // 方法不依赖 props/state 时依赖数组为空

    return <input ref={inputRef} placeholder={placeholder} />;
  }
);
SearchInput.displayName = 'SearchInput';

// ⚠️ 逃生舱口：优先通过 props 驱动，仅焦点管理、动画、第三方库集成时使用
```

---

## 6. Effect Hooks

### 6.1 useEffect 完整规范

```tsx
// ✅ 标准结构：定义 async → 调用 → cleanup
useEffect(() => {
  let cancelled = false;

  async function load() {
    const result = await getUserList(params);
    if (!cancelled) setData(result);  // 防止组件卸载后更新 state
  }

  load();
  return () => { cancelled = true; };
}, [params]);

// ❌ 禁止直接传 async（返回 Promise 而非 cleanup）
useEffect(async () => { … }, []);
```

**React 18 StrictMode [18+]**：开发环境 Effect 执行两次（mount→unmount→mount），暴露未清理副作用。解法：cleanup 必须完整撤销 effect。

```tsx
// ✅ 幂等的 Effect（可被执行多次）
useEffect(() => {
  const handler = () => setOnline(navigator.onLine);
  window.addEventListener('online',  handler);
  window.addEventListener('offline', handler);
  return () => {
    window.removeEventListener('online',  handler);
    window.removeEventListener('offline', handler);
  };
}, []);
```

**依赖数组说明**：

| 依赖数组 | 行为 | 注意 |
|----------|------|------|
| 省略 | 每次渲染后执行 | **禁止**用于网络请求 |
| `[]` | 仅 mount/unmount | StrictMode 下各执行两次 |
| `[a, b]` | `a` 或 `b` 变化后执行 | 必须列出所有闭包引用的变量 |

### 6.2 避免常见 Effect 误用

```tsx
// ❌ 误用：派生状态用 Effect 同步
useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
const fullName = `${firstName} ${lastName}`; // ✅ 直接计算

// ❌ 误用：通知父级用 Effect
useEffect(() => { onChange(value); }, [value]);
// ✅ 在事件处理中直接调用
const handleChange = (v: string) => { setValue(v); onChange(v); };

// ❌ 误用：依赖数组包含每次渲染都变化的对象/函数
useEffect(() => { load(options); }, [options]);  // options 每次是新对象 → 死循环
// ✅ 解法一：useMemo 稳定 options
const stableOptions = useMemo(() => options, [options.key]);
// ✅ 解法二：解构基本类型进依赖
useEffect(() => { load({ page, size }); }, [page, size]);
```

### 6.3 useLayoutEffect

仅在需要 paint **之前**同步读取/修改 DOM 时使用：

```tsx
// ✅ 读取 DOM 尺寸，避免先渲染再调整导致的视觉闪烁
useLayoutEffect(() => {
  const { height } = containerRef.current!.getBoundingClientRect();
  setHeight(height);
}, []);

// ⚠️ SSR 中会报警告，需改用 useEffect 或条件判断
```

---

## 7. Performance Hooks

### 7.1 useMemo

```tsx
// ✅ 适用：计算开销大，或引用稳定性影响子组件渲染
const filteredList = useMemo(
  () => rawList.filter(item => item.status === status).sort(compareFn),
  [rawList, status],
);

// ❌ 不必要：简单字符串拼接
const label = useMemo(() => `用户 ${name}`, [name]); // 直接用模板字符串
```

**使用 useMemo 的判断标准（满足任一）**：
1. 计算耗时（大数组过滤/排序、复杂树结构处理）
2. 结果作为引用传给 `React.memo` 组件或另一个 `useMemo`/`useCallback` 的依赖

### 7.2 useCallback

```tsx
// ✅ 传给 memo 子组件，防止引用变化触发无效重渲染
const handleDelete = useCallback(
  (id: string) => dispatch({ type: 'DELETE', payload: id }),
  [],  // dispatch 稳定，可省略
);

// ❌ 无 memo 子组件时无实际收益
const handleClick = useCallback(() => setCount(c => c + 1), []);
```

### 7.3 useTransition [18+]

```tsx
const [isPending, startTransition] = useTransition();

const handleSearch = (keyword: string) => {
  setKeyword(keyword);               // 紧急：立即响应输入
  startTransition(() => {
    setQuery(keyword);               // 非紧急：可被高优先级更新中断
  });
};

{isPending && <Spin size="small" />}
```

### 7.4 useDeferredValue [18+]

```tsx
const [keyword, setKeyword] = useState('');
const deferredKeyword = useDeferredValue(keyword);

// 搜索列表用 deferredKeyword，输入框用 keyword
// 输入立即生效，列表渲染在空闲时更新
const results = useMemo(
  () => rawList.filter(i => i.name.includes(deferredKeyword)),
  [rawList, deferredKeyword],
);

// isPending 状态：deferredKeyword 落后于 keyword 时为 true
const isPending = keyword !== deferredKeyword;
```

> `useTransition` 控制「哪个 setState 不紧急」；`useDeferredValue` 控制「哪个值的消费者可以滞后」。能控制 setState 调用处用前者，只能控制消费处用后者。

---

## 8. 其他内置 Hooks

### 8.1 useId [18+]

```tsx
// ✅ 生成服务端/客户端一致的唯一 ID，用于无障碍属性关联
const id = useId();
return (
  <>
    <label htmlFor={id}>用户名</label>
    <input id={id} />
  </>
);

// ❌ 不用于列表 key（key 从数据 id 取）
```

### 8.2 useSyncExternalStore [18+]

订阅 React 外部数据源的标准方式（替代 `useEffect + useState`）：

```tsx
// ✅ 订阅浏览器 API（窗口宽度、在线状态等）
function useWindowWidth() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('resize', cb);
      return () => window.removeEventListener('resize', cb);
    },
    () => window.innerWidth,
    () => 1200,  // SSR 服务端快照
  );
}
```

---

## 9. 自定义 Hook 设计规范

### 9.1 命名与文件位置

| 层级 | 位置 | 命名示例 |
|------|------|----------|
| 原语层（无业务） | `src/hooks/` | `useDebounce.ts`、`useToggle.ts`、`useLocalStorage.ts` |
| 领域层（单一业务） | `src/hooks/` 或 `src/pages/<Page>/hooks/` | `useUserList.ts`、`useOrderForm.ts` |
| 页面层（页面编排） | `src/pages/<Page>/hooks/` | `useUserListPage.ts` |

- 导出：**具名导出**（named export），禁止 default export 自定义 Hook。
- 不含 Hook 的纯工具函数放 `utils/`，不加 `use` 前缀。

### 9.2 标准 Hook 结构

```tsx
// ✅ 泛型数据列表 Hook（领域层模板）
export function usePagedList<T>(
  fetcher: (params: PageParams) => Promise<PageResult<T>>,
  defaultParams?: Partial<PageParams>,
) {
  const [params,  setParams]  = useState<PageParams>({ page: 1, pageSize: 20, ...defaultParams });
  const [list,    setList]    = useState<T[]>([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<Error | null>(null);

  const load = useCallback(async (query: PageParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher(query);
      setList(res.list);
      setTotal(res.total);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('加载失败'));
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => { load(params); }, [load, params]);

  const refresh    = useCallback(() => load(params), [load, params]);
  const changePage = useCallback((page: number, pageSize: number) => {
    setParams(prev => ({ ...prev, page, pageSize }));
  }, []);

  // ✅ 超过 2 个值时返回对象（方便重命名解构）
  return { list, total, loading, error, params, refresh, changePage };
}
```

### 9.3 设计原则

| 原则 | 说明 |
|------|------|
| **单一职责** | 一个 Hook 只解决一类问题；数据获取与 UI 状态应在不同 Hook 中 |
| **组合优于聚合** | 将多个小 Hook 组合为大 Hook，而非将所有逻辑塞进一个 Hook |
| **参数稳定性** | 函数/对象参数由调用方用 `useCallback`/`useMemo` 稳定，或 Hook 内用 `useRef` 保存最新值 |
| **幂等性** | 多次调用（StrictMode）或 Fast Refresh 重载时行为一致，无副作用残留 |
| **错误暴露** | 异步 Hook 返回 `error` 状态，不吞掉错误；或通过 `throw` 配合 ErrorBoundary |
| **返回值语义** | 超过 2 个值返回对象；仅 1-2 个值时可返回数组（与 `useState` 风格对齐） |

### 9.4 参数稳定性处理

```tsx
// ❌ 调用方未稳定函数参数，导致 Hook 内 useEffect 死循环
function Page() {
  const { list } = usePagedList(
    (params) => getUserList(params),  // 每次渲染都是新函数引用
  );
}

// ✅ 方案一：调用方用 useCallback 稳定
function Page() {
  const fetcher = useCallback((params) => getUserList(params), []);
  const { list } = usePagedList(fetcher);
}

// ✅ 方案二：Hook 内部用 useRef 保存最新函数（推荐，对调用方透明）
export function usePagedList<T>(fetcher: (params: PageParams) => Promise<PageResult<T>>) {
  const fetcherRef = useRef(fetcher);
  useEffect(() => { fetcherRef.current = fetcher; });

  const load = useCallback(async (params: PageParams) => {
    const res = await fetcherRef.current(params);  // 始终调用最新 fetcher
    // …
  }, []);  // load 引用稳定，不依赖 fetcher
}
```

---

## 10. React 版本差异速查

| 特性 | React ≤17 | React 18+ |
|------|-----------|-----------|
| 自动批量更新 | 仅 React 事件处理器内 | 全场景自动批量（setTimeout、Promise、原生事件）|
| 并发渲染 | 不支持 | 支持（须使用 `createRoot`） |
| `useTransition` | 不存在 | ✅ 内置 |
| `useDeferredValue` | 不存在 | ✅ 内置 |
| `useId` | 不存在（需第三方） | ✅ 内置 |
| `useSyncExternalStore` | 需 `use-sync-external-store` polyfill | ✅ 内置 |
| `useInsertionEffect` | 不存在（CSS-in-JS 库专用） | ✅ 内置 |
| StrictMode Effect | 执行一次 | 开发环境执行两次（暴露未清理副作用）|
| `forwardRef` | 必须配合 `useImperativeHandle` | 同左（React 19 废弃，直接用 ref prop） |
| `flushSync` | 可用但场景少 | 用于强制退出自动批量 |

---

## 11. 常见错误与修正

| 错误模式 | 问题 | 修正 |
|----------|------|------|
| Effect 依赖数组遗漏闭包变量 | 使用旧值，产生 bug | 补全依赖；函数不应触发 effect 时用 `useRef` 保存最新值 |
| `useEffect` 第一参数为 `async` | cleanup 返回 Promise，React 忽略 | 内部定义 async 函数后调用 |
| 未清理订阅 / 定时器 | 内存泄漏、卸载后 setState 警告 | 返回 cleanup 函数 |
| 所有回调默认套 `useCallback` | 增加内存开销，降低可读性 | 仅传给 `memo` 子组件或其他 deps 的函数使用 |
| Effect 内修改 DOM | 可能闪烁，与 React 渲染冲突 | 改用 `useLayoutEffect`；或用 ref 访问节点 |
| Context 粒度过粗（消费者多余重渲染） | 无关更新触发重渲染 | 拆分 Context；稳定 value 引用；用选择器 |
| 自定义 Hook 不以 `use` 开头 | lint 无法检测 Hooks 违规调用 | 严格遵守命名约定 |
| Hook 中混写数据请求 + UI 状态 + 业务逻辑 | 难以测试、复用、维护 | 按三层分离，组合使用 |
| 函数参数未稳定传给含 Effect 的 Hook | Effect 死循环 | 调用方 `useCallback` 稳定，或 Hook 内用 `useRef` 保存 |

---

## 12. 与 lint / review 的衔接

- 以下场景应优先加载本文件审查：改动含 `useEffect` / `useLayoutEffect` / `useMemo` / `useCallback`；新增或修改自定义 Hook；改动请求、订阅、定时器、Context Provider；存在 `props -> state -> effect` 一类同步逻辑。
- 项目应启用或对齐 `eslint-plugin-react-hooks`；lint 辅助发现问题，review 仍需判断清理、竞态、过度抽象与隐式耦合。

## 13. 可直接产出 finding 的问题类型（摘要）

- `useEffect` 缺少清理；故意漏写依赖；派生值 `state + effect` 二次同步；公共 Hook 隐式读页面路由/私有 Context；请求未处理竞态/取消；用 `ref` 代替本应驱动渲染的状态；滥用 `useMemo` / `useCallback`。

## 14. Hook 与单测（与一般约定）

- 自定义 Hook 测试优先 `renderHook` 或最小宿主组件，不为测试暴露额外生产接口。
- 涉及请求、订阅、定时器、取消时，至少覆盖：初始状态、成功、失败、卸载或依赖变化后的清理。

## 15. 遗留与一般兼容

- 业务域 Hook 可在模块边界内协调遗留 `dispatch`、model、路由；**对外复用**的公共 Hook 不应隐式依赖 Dva/Umi model 或页面私有上下文，应通过参数或上层组合注入。
- 若暂未完整启用 Hook lint，新增与改动仍应按依赖完整性、清理与竞态收敛。

---

**说明**：若本文件与项目 `AGENTS.md`、`rules/typescript/` 或业务方最新书面配置冲突，以**项目侧**为准。组件整体写法见 `coding-style.md`，工程目录见 `patterns.md`。

### 参考

- [../common/hooks.md](../common/hooks.md)
- [../common/coding-style.md](../common/coding-style.md)
- [coding-style.md](./coding-style.md)
- [patterns.md](./patterns.md)
- [testing.md](./testing.md)
