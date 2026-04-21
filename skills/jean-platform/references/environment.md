# Jean 平台环境管理

## 环境定义

| 环境值 | 定位 | 说明 |
| ---- | ---- | ---- |
| `test` | 线下测试 | 对应 QA 网络，允许自由发布 |
| `stage` | 预发 / UAT | 线上网络但资源受限，**严禁跑生产数据 / 压测** |
| `product` | 生产 | 必须审批 + 二次确认 |
| `custom-*` | 临时环境 | 特性分支或多活联调，需平台管理员创建 |

## 查看环境

通过 MCP：

```bash
mcp jean env list --app={appUk}
```

或 HTTP（由 `scripts/*.ts` 封装）：

```text
GET /jean/v1/apps/{appUk}/envs
Header: Authorization: Bearer {token}
```

返回字段含：`env`、`cluster`、`replicas`、`lastDeployCommit`、`healthStatus`。

## 新增环境

仅 **应用负责人** 或 **平台管理员** 可执行：

```bash
mcp jean env create --app={appUk} --env=custom-feat-xxx \
  --base=stage \
  --replicas=1
```

要求：

- `env` 命名仅允许 `[a-z0-9-]`
- `--base` 用于复制现有环境的资源和配置
- `replicas` 建议 `1`（临时环境避免浪费资源）
- 创建后自动生成的配置项仍需在统一配置中心 review（见 `skills/backender/java/middleware/unified-config.md`）

## 清理临时环境

```bash
mcp jean env delete --app={appUk} --env=custom-feat-xxx
```

- 临时环境最长 **14 天**，到期前会邮件提醒
- 删除操作 **不可逆**，脚本调用必须显式传 `--confirm`

## 与构建部署的关系

- `build-deploy.ts --env=xxx` 前会先调用本处的 list 接口校验环境是否存在，不存在则退出码 `22`
- 生产环境部署额外要求：有效的发布工单号，脚本通过 `--ticket=XXX` 透传

## 最佳实践

- 每个长期迭代分支保留 **一个临时环境**，迭代合并后立刻清理
- `stage` 与 `product` 的配置差异集中放在统一配置中心，不要写死在代码
- 多活 / 多机房部署在 Jean 里对应 **多个 env**，不要用单 env + 多 replicas 模拟
