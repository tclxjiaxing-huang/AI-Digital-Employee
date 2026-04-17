# Jean 平台构建 & 部署流程

## 前置条件

1. token 已就绪（`references/auth.md` 四条路径任一）
2. `appUk` 已识别：

   ```bash
   npx tsx skills/jean-platform/scripts/get-appuk.ts
   ```

   脚本读取 `git remote get-url origin` 并查询 Jean 平台，返回 `appUk`，失败时提示用户手动填入。
3. 目标环境已创建（`references/environment.md`）
4. 本地工作区 clean 或已明确允许带 uncommitted 打包

## 整体时序

```text
get-appuk  →  check-env  →  validate-token
                ↓
           触发构建 (buildId)
                ↓
          轮询构建状态（最多 15min）
                ↓
           构建成功？—— 否 → 输出日志链接并中止
                ↓ 是
           触发部署 (deployId)
                ↓
          轮询部署状态（最多 15min）
                ↓
           部署成功？—— 否 → 输出事件链接并告警
                ↓ 是
               完成
```

## 脚本入口

`scripts/build-deploy.ts` 串联全流程：

```bash
npx tsx skills/jean-platform/scripts/build-deploy.ts \
  --env=stage \
  [--branch=main] \
  [--commit=HEAD] \
  [--timeout=900]
```

参数：

| 参数 | 必选 | 说明 |
| ---- | ---- | ---- |
| `--env` | 是 | `test` / `stage` / `product`，需在 Jean 平台已存在 |
| `--branch` | 否 | 默认 `main`；CI 场景传入当前分支 |
| `--commit` | 否 | 默认当前 HEAD |
| `--timeout` | 否 | 单阶段超时秒数，默认 900（15min） |
| `--dry-run` | 否 | 只打印将要执行的动作，不真正触发 |

## 构建阶段

1. 调用 Jean 构建接口（通过 MCP 或 HTTP），提交 `appUk` / `branch` / `commit`
2. 获取 `buildId`
3. 每 5s 轮询 `GET /build/{buildId}`，状态集合：`PENDING` / `RUNNING` / `SUCCESS` / `FAILED` / `CANCELLED`
4. 终止条件：
   - `SUCCESS` → 进入部署
   - `FAILED` / `CANCELLED` → 退出码 `10`，输出构建日志 URL
   - 超时 → 退出码 `11`，保留 `buildId` 以便人工跟进

## 部署阶段

1. 使用上一步的 `artifactId` 或 `buildId` 触发部署，目标为 `--env`
2. 获取 `deployId`
3. 每 5~10s 轮询 `GET /deploy/{deployId}`
4. 终止条件：
   - `SUCCESS` → 退出码 `0`
   - `FAILED` / `ROLLED_BACK` → 退出码 `20`
   - 超时 → 退出码 `21`

## 并发与安全

- 同一 `appUk + env` **串行部署**；脚本启动前先查当前是否有进行中的部署，若有则提示用户
- 生产部署 `--env=product` 必须加 `--confirm="I-KNOW-THIS-IS-PROD"` 才会实际触发
- 失败回滚走平台后台，**脚本不主动回滚**，仅输出回滚链接

## 日志与产物

- 脚本每个阶段输出：`[time] [stage] buildId=xxx status=xxx elapsed=xs`
- 失败时打印 Jean 平台对应的构建 / 部署详情 URL，便于人工介入
- token 只脱敏打印 `****{last4}`

## 常见错误

| 错误 | 原因 | 处理 |
| ---- | ---- | ---- |
| `401 Unauthorized` | token 失效 | 重新走 `auth.md` 四条路径 |
| `404 appUk not found` | `appUk` 错误 | 重新运行 `get-appuk.ts` |
| `409 build in progress` | 已有构建运行 | 等待或人工取消 |
| `422 env not ready` | 目标环境未创建 | 参考 `environment.md` 新增 |
