---
description: React 及 Ant Design Pro 安全规范与防范工具（XSS、CSRF、依赖安全等）；继承并扩展 common/security.md。覆盖 React 18 及其前后版本的差异。
globs: src/**/*.{ts,tsx}
alwaysApply: false
---

> 本文件扩展了 [common/security.md](../common/security.md)，补充了 Web 平台特定的安全规范。

# React 与 Web 安全规范 (Web Security Rules)

**适用**：本规则约束 React 应用（尤其是基于 Ant Design Pro/Umi 的中后台系统）在处理用户输入、DOM 渲染、权限控制、网络请求、以及 Web 平台级安全策略时的规范。

**版本基线**：React **18** 及 Ant Design Pro 5.x 为主线；与 **React 17 及以下** 有行为差异的条目，单独标注 `[≤17]` 与 `[18+]`。

---

## 对 AI 的硬约束（优先执行）

| 类型 | 要求 |
|------|------|
| **XSS：富文本渲染** | **永远不要**注入未清洗的 HTML。**禁止**直接使用 `dangerouslySetInnerHTML` 渲染不受信任的内容。**必须**配套使用 `dompurify` 等本地审查过的工具清洗。 [18+] 结合 `useMemo` 缓存清洗结果，防止并发渲染（Concurrent Rendering）异常。 |
| **XSS：动态 URL** | `<a>` 标签的 `href` 若为动态绑定，**必须**校验协议，**禁止** `javascript:` 伪协议注入。 |
| **XSS：直接 DOM 访问** | **禁止**通过 `ref` 或 `findDOMNode()` 绕过 React 机制直接向 DOM 使用 `innerHTML` 插入内容。 |
| **SSR / RSC 注入** | 服务端渲染或注入 JSON 到 HTML `<script>` 时，**必须**将 `<` 转义为 `\u003c` 或使用 `serialize-javascript`。 |
| **DOM ID 生成 [18+]**| **必须**使用 React 18 的 `useId()` 生成跨端稳定的 DOM ID，防范第三方扩展劫持与 Hydration 报错。**禁止**使用 `Math.random()` 拼接 ID。 |
| **表单与防滥用** | 状态变更类表单**必须**有 CSRF 防御与提交限流；优先使用蜜罐（Honeypots）或轻量级控制，避免默认滥用重度 CAPTCHA。 |
| **Ant Design 权限控制** | 严格使用 `access.ts` 和 `<Access>` 组件进行前端展示拦截，同时**声明警告**：敏感业务**必须**配合后端鉴权。 |

---

## 1. Web 平台安全策略

### 1.1 内容安全策略 (Content Security Policy, CSP)

生产环境**必须**始终配置 CSP。

**基于 Nonce 的 CSP 规范：**
避免使用 `'unsafe-inline'`，脚本应使用单次请求级别的 nonce (`'nonce-{RANDOM}'`)。

```text
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{RANDOM}' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: https:;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://*.example.com;
  frame-src 'none';
  object-src 'none';
  base-uri 'self';
```
*注意：必须根据项目的实际情况调整 origins。严禁未加思考直接照搬此代码块。*

### 1.2 HTTPS 与安全响应头 (HTTPS and Headers)

服务端或路由网关应配置以下安全头：

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### 1.3 第三方脚本 (Third-Party Scripts)

- **异步加载**：必须异步加载第三方脚本（使用 `async` / `defer`）。
- **子资源完整性 (SRI)**：当从 CDN 提供资源时，必须使用 SRI 加密校验。
- **定期审计**：每季度对第三方脚本进行审计。
- **私有化部署**：对于关键依赖，在条件允许时优先考虑本地自我托管（Self-hosting）。

---

## 2. XSS 防御 (Cross-Site Scripting Prevention)

React 默认会对 JSX 中的花括号表达式内的字符串进行自动转义（Escaping），拦截大部分基本的 XSS 攻击。但在以下场景必须遵循防范准则：

- **永远不要**注入未清洗的 HTML。
- **避免**使用 `innerHTML` / `dangerouslySetInnerHTML`，除非内容已经被预先清洗。
- **转义**动态模板值。
- 当绝对需要渲染用户 HTML 时，**必须**使用本地经过审查的清洗器进行清洗。

### 2.1 `dangerouslySetInnerHTML` 与 `dompurify`

当业务确实需要渲染来自服务端的富文本 HTML 时：
- **[18+] 并发渲染与 Strict Mode**：在 React 18 中，组件可能会在屏幕更新前在后台“试渲染”多次。把 `dompurify.sanitize()` 放入 `useMemo` 中，避免黑盒 HTML 内容在多次 Render 中重算或产生状态不同步。

```tsx
// ✅ 规范用法：结合 DOMPurify 与 useMemo
import DOMPurify from 'dompurify';
import { useMemo } from 'react';

function SafeHtmlRenderer({ htmlContent }: { htmlContent: string }) {
  const cleanHtml = useMemo(() => {
    return DOMPurify.sanitize(htmlContent, { USE_PROFILES: { html: true } });
  }, [htmlContent]);

  return <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
}
```

### 2.2 危险 URL (javascript: 伪协议)

若动态链接来自用户输入，进行协议验证：
```tsx
// ✅ 正确：在渲染前进行 URL 验证
function isValidUrl(url: string) {
  return /^(https?|mailto):/i.test(url);
}
<a href={isValidUrl(userUrl) ? userUrl : '#'}>点击查看</a>
```

---

## 3. 表单与请求安全 (Forms)

除了基础的前端展示控制，状态变更类表单及其提交环节必须遵循以下规范：

- **CSRF 防护**：针对状态变更表单，必须实施跨站请求伪造（CSRF）防护。
- **速率限制**：提交端点必须配置限流（Rate limiting）。
- **双重验证**：必须同时进行客户端与服务端的强校验。
- **反滥用策略**：优先使用蜜罐（Honeypots）或轻量级防刷控制，避免将重型 CAPTCHA（验证码）作为默认手段。

---

## 4. React 版本差异细节

### 4.1 DOM ID 的安全性 (`useId`)

- **[18+] 必须使用 `useId`**：在服务端和客户端生成完全一致的、带冒号的稳定 ID，防范第三方扩展劫持，避免 Hydration 报错。
- **[≤17] 处理方式**：依赖构建上下文或 `lodash/uniqueId`，严禁在渲染周期内调用 `Math.random()` 产生不可靠的 ID。

### 4.2 严格模式与副作用泄漏

- **[18+] Strict Mode** 会在开发环境强制卸载并双重装载组件（执行两次 Effect）。如果 Effect 中处理了敏感数据的订阅、获取或 WebSocket 通信，**必须提供清除函数（Cleanup）**，否则极易导致敏感数据泄漏。

---

## 5. Ant Design Pro 特定安全规范

### 5.1 拦截器与 CSRF
在 `src/app.tsx` 中配置 Umi Request 拦截器时：如果采用 Cookie 存储鉴权状态，强烈推荐后端配合设置 `HttpOnly` 与 `SameSite=Strict` 以防御 CSRF；若需显式传递 CSRF Token，在拦截器中全局附加。

### 5.2 权限路由与渲染 (RBAC)
使用 `access.ts` 和 `<Access>` 提供前端权限模型时：**前端的隐藏只防君子不防黑客，接口层必须校验对应角色的鉴权**。

### 5.3 `<ProTable>` 自定义渲染
在 `<ProTable>` 写 `columns` 配置时，对于不受信的富文本数据：
- 默认不传 `render`（文本渲染安全）。
- 若返回了 HTML 结构的 React 节点，必须按规范用 `dompurify` 过滤。
