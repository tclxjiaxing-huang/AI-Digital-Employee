# 后端全链路告警机制规范

> AI 数字员工 - 后端服务监控告警 PDCA 闭环

## 何时使用

- 配置后端服务监控埋点
- 设置告警规则和阈值
- 处理线上告警
- 复盘告警并优化

---

## 一、监控埋点（Plan-Do）

### 1.1 指标分类

| 分类 | 指标 | 说明 |
|------|------|------|
| **请求量** | `http_requests_total` | 总请求数 |
| **延迟** | `http_request_duration_seconds` | P50/P95/P99 |
| **错误率** | `http_requests_total{status=~"5.."}` | 5xx 占比 |
| **系统** | cpu_usage、memory_usage | 资源使用 |
| **业务** | biz_operation_total | 业务操作计数 |
| **依赖** | dependency_latency_seconds | 外部调用延迟 |

### 1.2 埋点规范

**Java（Spring Boot + Micrometer）**

```java
@Service
@RequiredArgsConstructor
public class PromptDataService {

    private final MeterRegistry meterRegistry;

    /**
     * 计数器：业务操作计数
     */
    public Long createPrompt(CreatePromptRequest request) {
        Timer.Sample sample = Timer.start(meterRegistry);
        try {
            // 业务逻辑
            meterRegistry.counter("prompt.created.total", "status", "success").increment();
            return id;
        } catch (BusinessException e) {
            meterRegistry.counter("prompt.created.total", "status", "business_error").increment();
            throw e;
        } catch (Exception e) {
            meterRegistry.counter("prompt.created.total", "status", "system_error").increment();
            throw e;
        } finally {
            sample.stop(Timer.builder("prompt.create.duration")
                .description("提示词创建耗时")
                .tag("status", "success")
                .register(meterRegistry));
        }
    }
}
```

**Python（FastAPI + Prometheus Client）**

```python
from prometheus_client import Counter, Histogram

# 业务计数器
PROMPT_CREATED = Counter(
    'prompt_created_total',
    '提示词创建计数',
    ['status']
)

REQUEST_LATENCY = Histogram(
    'prompt_request_duration_seconds',
    '提示词接口耗时',
    ['endpoint'],
    buckets=(0.01, 0.05, 0.1, 0.5, 1.0, 2.0, 5.0)
)

@router.post("/prompts")
async def create_prompt(request: CreatePromptRequest):
    with REQUEST_LATENCY.labels(endpoint="create_prompt").time():
        try:
            result = await service.create(request)
            PROMPT_CREATED.labels(status="success").inc()
            return result
        except BusinessException as e:
            PROMPT_CREATED.labels(status="business_error").inc()
            raise
        except Exception as e:
            PROMPT_CREATED.labels(status="system_error").inc()
            raise
```

**Go（Gin + Prometheus Client）**

```go
var (
    promptCreatedTotal = prometheus.NewCounterVec(
        prometheus.CounterOpts{
            Name: "prompt_created_total",
            Help: "提示词创建计数",
        },
        []string{"status"}
    )
    requestDuration = prometheus.NewHistogramVec(
        prometheus.HistogramOpts{
            Name:    "prompt_request_duration_seconds",
            Help:    "提示词接口耗时",
            Buckets: []float64{0.01, 0.05, 0.1, 0.5, 1.0, 2.0},
        },
        []string{"endpoint"},
    )
)

func init() {
    prometheus.MustRegister(promptCreatedTotal, requestDuration)
}

func createPrompt(c *gin.Context) {
    timer := prometheus.NewTimer(requestDuration.WithLabelValues("create_prompt"))
    defer timer.ObserveDuration()
    
    // 业务逻辑
    promptCreatedTotal.WithLabelValues("success").Inc()
}
```

### 1.3 Actuator / Metrics 端点

```yaml
# Java application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus,metrics
  metrics:
    export:
      prometheus:
        enabled: true
```

```python
# Python FastAPI
@app.get("/metrics")
async def metrics():
    return Response(content=generate_latest(), media_type="text/plain")

@app.get("/health")
async def health():
    return {"status": "healthy"}
```

```go
// Go Gin
import "github.com/prometheus/client_golang/prometheus/promhttp"

router.GET("/metrics", gin.WrapH(promhttp.Handler()))
router.GET("/health", func(c *gin.Context) {
    c.JSON(200, gin.H{"status": "healthy"})
})
```

---

## 二、告警规则（Plan）

### 2.1 告警分级

| 级别 | 触发条件 | 处理时效 | 通知渠道 |
|------|----------|----------|----------|
| **P0 致命** | 服务不可用、核心功能崩溃 | 5 分钟内 | 企业微信 + 短信 |
| **P1 严重** | 错误率 > 5%、P99 > 3s | 15 分钟内 | 企业微信 |
| **P2 警告** | 错误率 > 1%、P99 > 1s、CPU > 80% | 1 小时内 | 钉钉 |
| **P3 提示** | 性能下降、连接池接近上限 | 下个工作日 | 邮件 |

### 2.2 告警阈值

```yaml
# prometheus_alerts.yml
groups:
  - name: backend_alerts
    rules:
      # === P0 致命 ===
      - alert: ServiceDown
        expr: up{job="backend-service"} == 0
        for: 1m
        labels:
          severity: critical
          level: P0
        annotations:
          summary: "服务不可用"
          description: "服务已停止运行超过 1 分钟"

      - alert: HighErrorRateFatal
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.2
        for: 2m
        labels:
          severity: critical
          level: P0
        annotations:
          summary: "错误率超过 20%"

      # === P1 严重 ===
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.05
        for: 2m
        labels:
          severity: warning
          level: P1
        annotations:
          summary: "错误率超过 5%"

      - alert: HighLatencyP99
        expr: histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])) > 3
        for: 5m
        labels:
          severity: warning
          level: P1
        annotations:
          summary: "P99 延迟超过 3 秒"

      # === P2 警告 ===
      - alert: HighLatencyP95
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
          level: P2
        annotations:
          summary: "P95 延迟超过 1 秒"

      - alert: HighCPU
        expr: cpu_usage > 80
        for: 5m
        labels:
          severity: warning
          level: P2
        annotations:
          summary: "CPU 使用率超过 80%"

      - alert: HighMemory
        expr: memory_usage > 85
        for: 5m
        labels:
          severity: warning
          level: P2
        annotations:
          summary: "内存使用率超过 85%"

      # === P3 提示 ===
      - alert: HighConnectionPoolUsage
        expr: db_connections_active / db_connections_max > 0.8
        for: 10m
        labels:
          severity: info
          level: P3
        annotations:
          summary: "数据库连接池使用率超过 80%"
```

---

## 三、告警执行（Do）

### 3.1 告警通知格式

```
【P1 告警】后端服务异常

服务名称: tcwlservice-kf-wow-api
告警级别: P1
环境: production
触发时间: 2024-01-15 10:30:00
持续时长: 3 分钟
告警指标: 错误率 5.2%（阈值 > 5%）
告警次数: 第 2 次
影响范围: 用户创建接口
可能原因: 数据库连接超时
建议操作: 检查数据库连接、扩大连接池

负责人: @xxx
监控大盘: [点击查看](url)
告警ID: alert_20240115_001
```

### 3.2 通知渠道

| 级别 | 企业微信 | 钉钉 | 邮件 | 短信 |
|------|----------|------|------|------|
| P0 | ✅ 必发 | - | 汇总 | ✅ 必发 |
| P1 | ✅ 必发 | - | 汇总 | - |
| P2 | - | ✅ 必发 | ✅ 可选 | - |
| P3 | - | ✅ 必发 | ✅ 可选 | - |

### 3.3 告警升级机制

```
告警触发 → P2/P1 未确认
    ↓ 15 分钟
自动升级 P2 → P1，P1 → P0
    ↓ 30 分钟未处理
通知上级主管
```

---

## 四、告警控制（Check）

### 4.1 告警处理流程

```
告警触发
    ↓
值班人员确认告警（5 分钟内响应）
    ↓
分析告警原因（15 分钟内定位）
    ↓
执行应急操作（止血）
    ↓
问题修复
    ↓
告警恢复
    ↓
复盘分析
```

### 4.2 告警响应 SLA

| 级别 | 响应时间 | 定位时间 | 恢复时间 |
|------|----------|----------|----------|
| P0 | 5 分钟 | 15 分钟 | 30 分钟 |
| P1 | 15 分钟 | 30 分钟 | 2 小时 |
| P2 | 1 小时 | 2 小时 | 当日 |
| P3 | 工作时间 | 下个工作日 | 下个工作日 |

### 4.3 告警状态

| 状态 | 说明 |
|------|------|
| Firing | 告警触发中 |
| Pending | 告警等待确认（for 时间内） |
| Resolved | 告警已恢复 |
| Acknowledged | 告警已确认，正在处理 |
| Escalated | 告警已升级 |

---

## 五、告警改善（Act）

### 5.1 告警复盘模板

```
# 告警复盘报告

## 基本信息
- 告警ID: alert_20240115_001
- 告警时间: 2024-01-15 10:30:00
- 恢复时间: 2024-01-15 11:15:00
- 持续时长: 45 分钟
- 影响范围: 用户创建功能

## 问题原因
[详细描述根因]

## 处理过程
| 时间 | 操作 | 耗时 |
|------|------|------|
| 10:30 | 告警触发 | - |
| 10:35 | 确认告警 | 5 分钟 |
| 10:45 | 定位根因 | 10 分钟 |
| 11:00 | 执行修复 | 15 分钟 |
| 11:15 | 验证恢复 | 15 分钟 |

## 影响评估
- 影响用户数: 约 100 人
- 失败请求数: 500+
- 业务损失: 低

## 根因分析（5 Why）
1. 为什么用户创建失败？ → 数据库连接超时
2. 为什么数据库连接超时？ → 连接池耗尽
3. 为什么连接池耗尽？ → 慢查询占用连接
4. 为什么有慢查询？ → 缺少索引
5. 为什么缺少索引？ → 上次变更未评估影响

## 改进措施
| 措施 | 负责人 | 完成时间 |
|------|--------|----------|
| 1. 添加数据库索引 | @xxx | 2024-01-16 |
| 2. 优化慢查询 | @xxx | 2024-01-17 |
| 3. 增加连接池监控告警 | @xxx | 2024-01-18 |
| 4. 变更评审增加数据库影响检查 | @xxx | 2024-01-20 |

## 预防措施
- [ ] 添加数据库连接池告警（P2 → P1 提前预警）
- [ ] 完善数据库变更 checklist
- [ ] 增加接口耗时基线监控
```

### 5.2 告警优化 Checklist

| 检查项 | 频率 | 说明 |
|--------|------|------|
| 告警沉默检查 | 每次发布前 | 确保新功能不触发误报 |
| 阈值调优 | 每周 | 根据基线调整阈值 |
| 告警收敛 | 每月 | 减少重复告警 |
| 根因分析 | 每次 P0/P1 | 产出复盘报告 |
| 知识库更新 | 每次复盘后 | 完善告警处理手册 |

### 5.3 常见告警处理手册

| 告警 | 可能原因 | 排查命令 | 应急操作 |
|------|----------|----------|----------|
| ServiceDown | 进程崩溃/OOM | `docker ps`、`kubectl get pods` | 重启服务 |
| HighErrorRate | 代码异常/依赖故障 | 查看日志 | 回滚版本 |
| HighLatency | 数据库慢查询 | `show processlist` | 临时扩容 |
| HighCPU | 代码死循环/GC | `top`、`jstack` | 重启服务 |
| HighMemory | 内存泄漏 | `jmap`、`heap dump` | 重启服务 |
| DBConnectionExhausted | 连接池耗尽 | `show status` | 扩大连接池 |

---

## 六、监控大盘

### 6.1 核心指标

- 服务可用性（SLA）
- 请求量和错误率
- P50/P95/P99 延迟
- JVM/GC 指标（Java）
- 数据库连接池状态
- Redis 连接状态
- 业务核心指标

### 6.2 仪表盘模板

```
┌─────────────────────────────────────────────────────────┐
│ 服务健康概览                                              │
├─────────────────────────────────────────────────────────┤
│ 可用性: 99.95%  │ 错误率: 0.1%  │  P99: 230ms  │ QPS: 1000 │
├─────────────────────────────────────────────────────────┤
│ [请求量趋势图]    [错误率趋势图]   [延迟分布图]   [资源使用]  │
└─────────────────────────────────────────────────────────┘
```

---

## 七、检查清单

| 阶段 | 检查项 | 状态 |
|------|--------|------|
| Plan | 监控埋点已配置 | ⬜ |
| Plan | 告警阈值已设置 | ⬜ |
| Plan | 告警通知渠道已配置 | ⬜ |
| Do | 告警处理流程已文档化 | ⬜ |
| Do | 值班机制已建立 | ⬜ |
| Check | 告警响应 SLA 已定义 | ⬜ |
| Check | 告警状态追踪已建立 | ⬜ |
| Act | 复盘模板已制定 | ⬜ |
| Act | 改进措施已落实 | ⬜ |

---

## 规范参考

- `skills/backender/java/alerting.md` - Java 监控告警
- `skills/backender/python/alerting.md` - Python 监控告警
- `skills/backender/golang/alerting.md` - Go 监控告警
- `skills/backender/api/SKILL.md` - API 设计规范
