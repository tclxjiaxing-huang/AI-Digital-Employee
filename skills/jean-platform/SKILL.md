# Jean 平台发布部署 Skill

> 公司内部 **Jean 平台** 的发布部署工作流。官方未提供语言级 SDK，**默认通过 MCP 本地工具 + HTTP 直连** 完成 token 获取、构建、部署和环境管理（遵循"未提供 SDK → 直连"原则）。

## 何时使用

- 新项目首次接入 Jean 平台发布流水线
- 日常构建 / 部署 / 环境管理
- 自动化脚本（CI、AI Agent）触发发布

## 接入原则

| 场景                   | 选择                                       |
| ---------------------- | ------------------------------------------ |
| 本地 / AI Agent 自动化 | **MCP 本地工具**（推荐，最轻量）           |
| 自定义流水线脚本       | **HTTP 直连** + 本 Skill 中脚本模板        |
| 交互式发布             | 通过脚本触发，轮询结果，避免长时间挂起终端 |

## MCP 本地工具安装

```bash
curl -LsSf https://git.17usoft.com/gcxn/mcp/raw/master/mcp-local/install.sh | sh
```

安装脚本会注册 Jean 平台相关 MCP 命令，后续所有脚本统一调用 MCP CLI，不要在代码中直接调 Jean 内部接口。

## 目录结构

```text
skills/jean-platform/
├── SKILL.md                        ← 本文件：路由 + 公共逻辑
├── assets/
│   └── jean-token                  ← token 缓存（纯文本，运行期生成，.gitignore）
├── scripts/
│   ├── check-env.js                ← Node.js 环境检查（.js，任意 Node 版本可运行）
│   ├── validate-token.ts           ← 验证 token（可传入新 token 并保存）
│   ├── get-appuk.ts                ← 通过 git URL 识别 appUk
│   ├── get-jean-token.ts           ← 自动获取 token（打开浏览器登录）
│   └── build-deploy.ts             ← 构建部署自动化（构建 → 轮询 → 部署 → 轮询）
└── references/
    ├── auth.md                     ← token 获取完整流程（四条路径）
    ├── build-deploy.md             ← 构建 & 部署完整流程
    └── environment.md              ← 环境管理（查看 / 新增）
```

## 公共加载顺序

1. 读取本 `SKILL.md` 了解路由与原则
2. 运行 `scripts/check-env.js` 确认 Node / MCP / git 可用
3. 根据任务选择 references：
   - token 问题 → `references/auth.md`
   - 构建 / 部署 → `references/build-deploy.md`
   - 环境 → `references/environment.md`
4. 用 `scripts/*.ts` 执行实际操作

## token 管理原则

- **缓存位置**：`assets/jean-token`（纯文本，**禁止进 Git**）
- **获取路径**（详见 `references/auth.md`）：
  1. 环境变量 `JEAN_TOKEN`
  2. 本地缓存 `assets/jean-token`
  3. MCP CLI 自动刷新
  4. `get-jean-token.ts` 打开浏览器登录
- 每次使用前用 `validate-token.ts` 校验有效性；失效即重新走四条路径

## 构建 / 部署流程原则

详见 `references/build-deploy.md`。核心要点：

- 使用 `get-appuk.ts` 从 `git remote` 识别 `appUk`，避免手写错
- 先构建再部署，两步都是异步，**必须轮询状态**（轮询间隔 5~10s，超时阈值≥15 min）
- 构建失败直接中止，不要自动跳到部署
- 部署目标环境必须是已存在的环境（见 `references/environment.md`）
- 关键操作（生产部署、回滚）**必须在 CLI 中二次确认**，不要由 Agent 静默执行

## 本地 / 生产要求

| 检查项       | 要求                                              |
| ------------ | ------------------------------------------------- |
| Node.js      | ≥ 18（`check-env.js` 会校验）                     |
| MCP CLI      | 已通过上方安装命令安装                            |
| git          | 能访问 `git.17usoft.com`，remote 正常             |
| `JEAN_TOKEN` | 通过环境变量或 `assets/jean-token` 提供           |
| `.gitignore` | 必须包含 `skills/jean-platform/assets/jean-token` |

## 安全与合规

- token 等同账号凭据，**不得提交到仓库 / 聊天 / 日志**
- 生产环境部署必须走平台工单 + 审批流程
- 每次部署需留痕：`appUk`、`env`、`commit`、`操作人`
- 脚本输出中不要打印完整 token，可脱敏为 `****{last4}`

## 检查清单

| 检查项       | 要求                           | 状态 |
| ------------ | ------------------------------ | ---- |
| MCP 安装     | `install.sh` 已执行，命令可用  | ⬜   |
| Node 版本    | `check-env.js` 通过            | ⬜   |
| token 来源   | 按四条路径获取，未硬编码       | ⬜   |
| appUk 识别   | 由 `get-appuk.ts` 产出，未手写 | ⬜   |
| 构建轮询     | 有最大时长与超时处理           | ⬜   |
| 部署轮询     | 同上，且失败时不继续下一步     | ⬜   |
| token 入 git | 已进 `.gitignore`              | ⬜   |
| 生产部署     | 走平台审批 + 二次确认          | ⬜   |
