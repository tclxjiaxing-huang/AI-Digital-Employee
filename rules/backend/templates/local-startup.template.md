# [服务名称] 本地启动说明

> 本文档供研发、测试和 E2E 使用。机器可读信息以 `runtime-manifest.yaml` 为准，本文档负责解释模式、风险和排障。

## 1. 服务信息

| 字段 | 内容 |
| ---- | ---- |
| 服务名 | `[user-service]` |
| 技术栈 | `[Java 17 / Spring Boot 3]` |
| 默认模式 | `[local_isolated]` |
| Manifest 路径 | `[runtime-manifest.yaml]` |
| 最近更新时间 | `[YYYY-MM-DD]` |

## 2. 支持的 Runtime 模式

| 模式 | 用途 | 是否允许写 | 说明 |
| ---- | ---- | ---------- | ---- |
| `local_isolated` | `[本地开发 / E2E]` | `[是]` | `[本地 DB / 本地 Redis / 本地 MQ]` |
| `local_hybrid_qa_readonly` | `[本地读 QA 数据]` | `[否]` | `[QA DB 只读 / QA Redis 只读]` |
| `local_hybrid_qa_write` | `[隔离 QA 联调]` | `[是，限隔离资源]` | `[专用 schema / topic / bucket]` |
| `qa_remote` | `[远端联调参考]` | `[按 QA 服务约束]` | `[不替代本地启动]` |

## 3. 启动前准备

### 3.1 必需环境变量

| 变量 | 说明 | 必需模式 |
| ---- | ---- | -------- |
| `APP_ENV` | `[环境标识]` | `[全部]` |
| `DB_URL` | `[数据库连接串]` | `[qa 模式]` |
| `REDIS_URL` | `[Redis 地址]` | `[按需]` |

### 3.2 路径与权限前提

- `[当前工作目录可读取]`
- `[仓库根目录可进入]`
- `[AGENTS.md / 构建文件 / 主配置文件 / manifest 可读取]`
- `[若出现 Operation not permitted / Permission denied，直接判定为环境失败并停止启动]`

### 3.3 风险开关

- `[默认关闭消费者]`
- `[默认关闭定时任务]`
- `[默认关闭自动迁移]`
- `[默认关闭补偿任务]`

## 4. 启动步骤

### 4.1 `doctor`

```bash
[doctor command]
```

### 4.2 `start`

```bash
[start command]
```

### 4.3 readiness 检查

```bash
[readiness command or health url]
```

### 4.4 `smoke`

```bash
[smoke command]
```

### 4.5 `stop`

```bash
[stop command]
```

## 5. QA 依赖说明

### 5.1 QA 数据库

- `[默认只读 / 可写条件]`
- `[使用的专用账号 / schema / 前缀]`
- `[禁止自动 DDL / 自动 migration]`

### 5.2 QA 中间件

- `[Redis namespace]`
- `[MQ topic / group 隔离策略]`
- `[ES index / alias 隔离策略]`

## 6. 启动成功判定

- `[进程存活]`
- `[端口监听成功]`
- `[health/readiness 通过]`
- `[关键依赖连通]`
- `[smoke 成功]`

## 7. 常见排障

| 现象 | 原因 | 处理 |
| ---- | ---- | ---- |
| `[health 失败]` | `[profile 错误]` | `[检查 APP_ENV]` |
| `[DB 连通失败]` | `[QA 白名单或凭证问题]` | `[联系维护者 / 切只读模式]` |
| `[consumer 误启动]` | `[缺省开关未关闭]` | `[设置 disable flags]` |
| `[Operation not permitted / Permission denied]` | `[项目目录、配置文件或 IDE / Agent 缺少访问权限]` | `[修复目录权限、TCC / ACL 或切换到可读工作区后重试]` |

## 8. E2E 使用说明

- 先读 `runtime-manifest.yaml`
- 执行 `doctor`
- 若 `doctor` 报路径不可读或权限不足，归类为环境失败并停止
- 执行 `start`
- 等待 readiness
- 执行 `smoke`
- 再执行 E2E / 冒烟
- 最后执行 `stop`

## 9. 快速检查清单

- [ ] 已选定正确 Runtime 模式
- [ ] 已准备必需环境变量
- [ ] 已确认仓库根目录、当前工作目录和关键启动文件可读取
- [ ] 已确认 QA 依赖的只读 / 可写边界
- [ ] 已关闭不必要的消费者、定时任务和补偿任务
- [ ] 已跑通 readiness 与 smoke
