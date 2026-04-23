# TypeScript 安全规范

**适用**：`.ts` / `.tsx` 及 TypeScript 工具链中的 **类型安全、数据反序列化、动态代码与供应链** 相关风险。  
**Web / React / XSS / CSP** 的专项条目见 **`rules/react/security.md`** 与 **`rules/common/security.md`**。

**核心前提**：类型系统在 **编译期** 擦除，**不能**替代运行时校验与服务器端鉴权。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| **外部 JSON** | **`JSON.parse` 结果视为 `unknown`**，**必须**经 schema（Zod / Valibot 等）或等价校验后再赋给业务类型。**禁止** 双重断言 `as MyDto`。 |
| **动态代码** | **禁止** `eval`、`new Function(userInput)`、将用户输入拼进 **`import()`** 路径。 |
| **敏感数据** | **禁止** 在类型名、泛型参数、注释、示例常量中嵌入真实令牌、密钥、个人身份信息。 |
| **断言与逃逸** | **禁止** 用 `as any` / 多重断言绕过与安全相关的类型检查（如权限标记、已净化 HTML 类型）。 |
| **依赖** | 新增依赖前确认 **维护状态与漏洞**；锁文件与 **`npm audit`/`pnpm audit`** 纳入常规流程（与团队 CI 对齐）。 |
| **日志** | `console`、结构化日志中字段类型为 **`unknown`/`string`** 时仍须 **脱敏**；类型不能代替脱敏策略。 |

---

## 1. 不可信数据的类型策略

### 1.1 网络与存储

- **fetch / axios 响应 `data`**：先 **`unknown`**，校验后再进入域。
- **`localStorage`/`sessionStorage`**：读出为 **`string | null`**，**`JSON.parse`** 后同上。
- **URLSearchParams**：字符串参数默认 **未校验**，须在入口 **白名单 / schema**。

### 1.2 与 `unknown` 配合的窄化

```ts
import { z } from "zod";

const UserDto = z.object({ id: z.string().uuid(), name: z.string() });
type UserDto = z.infer<typeof UserDto>;

function parseUser(raw: unknown): UserDto {
    return UserDto.parse(raw);
}
```

---

## 2. 模板字符串与拼接

- **SQL / 命令 / Shell**：业务代码中 **禁止** 字符串拼接构造可执行片段；使用 **参数化查询** 或平台 API。
- **URL**：使用 **`URL`/`URLSearchParams`** 构造，避免手写 **`?` + 未编码** 片段导致开放重定向或注入。

---

## 3. 原型与对象字面量

- 处理 **任意对象** 时警惕 **`__proto__`**、**`constructor.prototype`** 等 **原型污染** 路径；合并对象用 **`Object.assign`/`structuredClone`/库** 的安全模式，避免手写深拷贝接受用户键名。

---

## 4. 类型断言与安全语义

- **不要** 创造「假安全」类型别名（如 `type SafeHtml = string`）而无运行时清洗；若需 **已净化 HTML**，用 **opaque/branded type** 且 **仅** 在清洗函数出口标注。

---

## 5. SSR、序列化与 `JSON` 注入

- 将数据嵌入 HTML **`<script type="application/json">`** 时：除转义外，类型上仍按 **`unknown`** 读出并校验（与 React 序列化条目互补，见 **`rules/react/security.md`**）。

---

## 6. `tsconfig` 与安全相关选项

- **`noImplicitOverride`**：防止意外重写敏感方法。
- **`exactOptionalPropertyTypes`**：减少「以为没传其实传了 `undefined`」的配置类 bug。
- **`noUncheckedIndexedAccess`**：防止未检查的下标访问在边界数据下崩溃或误用。

---

## 7. 工具链与 CI

- **typescript-eslint**：启用 **`no-floating-promises`**、**`no-misused-promises`**（在 async 边界）等，避免 **未处理 Promise** 导致部分失败路径未执行鉴权逻辑。
- **依赖**：固定版本范围 + 审计；**子依赖**  Overrides 按安全公告使用。

---

## 8. 审查清单（TS 专项）

- [ ] 所有 **跨信任边界** 输入已 **`unknown` + schema/校验**
- [ ] 无 **`eval` / `Function` / 动态 `import` 用户路径`**
- [ ] 无 **`as any`** 绕过安全相关检查
- [ ] 新增 npm 包已 **过漏洞与许可策略**
