# Jean 平台 Token 获取流程

按优先级尝试四条路径，取到第一个有效 token 即停止。每次使用前都应通过 `validate-token.ts` 校验；失效则 **重新从第一条开始**。

## 路径一：环境变量 `JEAN_TOKEN`

最高优先级，适合 CI / 容器：

```bash
export JEAN_TOKEN=xxxxxxxxxxxx
```

脚本读取：

```ts
const token = process.env.JEAN_TOKEN;
```

## 路径二：本地缓存 `assets/jean-token`

纯文本文件，长度即 token 本身（不带换行、不带 JSON）：

```bash
cat skills/jean-platform/assets/jean-token
```

脚本读取：

```ts
import { readFileSync, existsSync } from "node:fs";
const path = "skills/jean-platform/assets/jean-token";
const token = existsSync(path) ? readFileSync(path, "utf8").trim() : null;
```

**必须加入 `.gitignore`**：

```gitignore
skills/jean-platform/assets/jean-token
```

## 路径三：MCP CLI 自动刷新

若 MCP 本地工具已安装（见 `SKILL.md`），可直接调用：

```bash
mcp jean token --refresh
```

- 工具会根据本机登录态刷新 token 并写回 `assets/jean-token`
- 适合有 SSO 登录态的本地开发环境

## 路径四：浏览器登录（兜底）

前三条都失败时，执行 `get-jean-token.ts`：

```bash
npx tsx skills/jean-platform/scripts/get-jean-token.ts
```

- 脚本会打开默认浏览器，引导完成 SSO 登录
- 登录成功后 token 回写到 `assets/jean-token`
- 终端同时打印 `****{last4}` 脱敏提示，便于确认

## 校验

```bash
npx tsx skills/jean-platform/scripts/validate-token.ts
# 可选：传入新 token 并持久化
npx tsx skills/jean-platform/scripts/validate-token.ts --save=xxxxxxxxxxxx
```

校验逻辑：

1. 组装请求：`GET /jean/v1/me`（或当前 MCP 要求的探针接口），`Authorization: Bearer {token}`
2. `200` → 有效；`401/403` → 失效，返回非零退出码
3. 若传入 `--save`，校验成功后覆盖 `assets/jean-token`

## 失败与告警

- 四条路径全部失败：脚本退出码 `2`，输出引导用户手动登录 Jean 平台的链接
- 永远不要把 token 打印到 stdout / 日志（仅打印尾四位）
- token 过期频率高时，可检查是否被多台机器共享（Jean 平台会强制吊销重复会话）
