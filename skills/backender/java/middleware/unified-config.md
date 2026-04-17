# 统一配置中心接入规范

适用于 Java 及其他语言服务接入公司统一配置中心（`tcconfigcenter`）。**Java 首选 SDK**；其他语言或无法使用 SDK 的场景，**默认使用 HTTP 直连**（与 middleware 总览"未提供 SDK → 直连"原则一致）。

## 何时使用

- 从配置中心读取业务开关、阈值、白名单、下游地址等运行时配置
- DAL / cache / TurboMQ 等公司组件透传获取 `projectId` / `env`
- 多语言服务需要共享同一份配置源

## 接入方式选择

| 语言 / 场景 | 选择 | 说明 |
| ---- | ---- | ---- |
| Java | **SDK** | `com.ly.tcbase:configcenterclient` |
| Python / Go / Node 等无官方 SDK | **HTTP 直连** | 调用 `/tcconfigcenter6/v7/...` 接口，本地缓存 + 定时轮询 |
| 纯本地单元测试 | 环境变量或本地 `application.properties` | 不依赖配置中心 |

## Java SDK 方式

### 依赖

```xml
<dependency>
    <groupId>com.ly.tcbase</groupId>
    <artifactId>configcenterclient</artifactId>
    <version>6.2.0</version>
</dependency>
```

### 版本兼容（重要）

`configcenterclient 6.2.x` 解决了服务端网络异常导致本地缓存被意外更新的问题，但与老版本 `DAL` / `cache` 存在连接冲突：

| 依赖 | 最低版本 |
| ---- | ---- |
| `dal-new` | `≥ 3.5.3` |
| `tcwireless-jcomponent-cache` | `≥ 3.1.6` |

- 从 `6.1.*` 直接升级到 `6.2.1` 无兼容问题
- 从更老版本升级时若出现 DAL / cache 连接失败，须先同步升级这两个组件
- 若出现其他类冲突，业务侧自行排除

### 客户端建议

- **打开定时更新**：客户端支持定时刷新缓存，异常时可尽快恢复
- 统一用 try/catch 包装，异常时返回 null 或默认值，避免拖垮主链路

```java
public final class ConfigCenterUtil {

    public static String get(String key) {
        try {
            return ConfigCenterClient.get(key);
        } catch (Throwable e) {
            log.error("读取统一配置失败, key={}", key, e);
            return null;
        }
    }

    public static <T> T get(String key, Class<T> type) {
        String raw = get(key);
        return StringUtils.isNotBlank(raw) ? JSON.parseObject(raw, type) : null;
    }
}
```

### 环境与 UK

- `projectId` / `env` 由环境变量和 SDK 自动识别，**不要手写**
- 本地可使用 `src/main/resources/tcbase.properties`：

```properties
tcbase.appName=your.app.uk
tcbase.environment=test
```

- `env` 只允许 `test` / `stage` / `product`，不要直接把 Spring 占位符传进来

## HTTP 直连方式（其他语言默认）

**Host**：`http://tccomponent.17usoft.com`
**Header**：`Authorization: Basic {token}`（具体 token 联系统一配置同学申请）

### 获取单个 key

```text
GET /tcconfigcenter6/v7/getspecifickeyvalue/{env}/{serverRoom}/{projectName}/{key}
```

| 参数 | 必选 | 说明 |
| ---- | ---- | ---- |
| `projectName` | 是 | 应用天眼标识 |
| `env` | 是 | 环境（`test` / `stage` / `product`） |
| `serverRoom` | 是 | 机房，默认 `Default` |
| `key` | 是 | 配置 key |

响应直接返回 value 的字符串。

### 获取某环境全部 key

```text
GET /tcconfigcenter6/v7/getconfiginfolist/{projectName}/{env}/{serverRoom}
```

响应是配置对象数组，字段包含 `projectName` / `key` / `value` / `group` / `env` / `serverRoom` / `version` / `updatedTime` 等。

### 值的优先级

1. 当前环境 / 当前机房
2. 当前环境 / default 机房
3. 父环境 / 与当前同名的机房
4. 父环境 / default 机房

若 default 机房与当前机房存在同名 key，**当前机房覆盖 default 机房**。

### 客户端直连落地要求

- **本地缓存 + 定时刷新**：进程内缓存配置，失败时返回最后一次成功值；刷新间隔建议 30~60s，与 SDK 行为一致
- **超时与退避**：HTTP 请求单次超时 ≤ 3s；连续失败做指数退避，避免雪崩
- **大批量 key**：若业务已知自己要读的 key，优先用"单个 key"接口；全量拉取仅用于初始化或批量比对
- **敏感信息**：token 不要写死在仓库，放到环境变量或密钥管理

### 示例（Python 伪代码）

```python
import base64, requests, time

HOST = "http://tccomponent.17usoft.com"
TOKEN = os.environ["CONFIG_CENTER_TOKEN"]

def get_value(env: str, project: str, key: str, room: str = "Default") -> str | None:
    url = f"{HOST}/tcconfigcenter6/v7/getspecifickeyvalue/{env}/{room}/{project}/{key}"
    resp = requests.get(url, headers={"Authorization": f"Basic {TOKEN}"}, timeout=3)
    resp.raise_for_status()
    return resp.text
```

## 公共原则

- **不要在代码里硬编码业务参数**，优先读配置中心
- **回退策略**：配置中心不可用时，使用进程内缓存；缓存缺失时使用编译期默认值并打告警
- **变更审计**：敏感配置变更需走平台审批，不允许绕过直接调内部接口
- **接入文档**：`interfaces.md` 写清每个 key 的 `projectName` / `env` / `serverRoom` / 类型 / 默认值 / 变更人

## 检查清单

| 检查项 | 要求 | 状态 |
| ---- | ---- | ---- |
| 接入方式 | 已按"无 SDK 默认直连"原则确认 Java SDK 或 HTTP 直连 | ⬜ |
| Java 版本 | `configcenterclient ≥ 6.2.0`；`dal-new ≥ 3.5.3`；`cache ≥ 3.1.6` | ⬜ |
| 直连参数 | `host` / `token` / `projectName` / `env` / `serverRoom` / `key` 均已写入文档 | ⬜ |
| 缓存 | 客户端有本地缓存 + 定时刷新 + 失败回退 | ⬜ |
| 敏感信息 | token 来自环境变量或密钥管理，未进仓库 | ⬜ |
| 回退 | 配置中心异常时有降级策略 | ⬜ |
| 文档 | `interfaces.md` 列出全部 key 及默认值 | ⬜ |
