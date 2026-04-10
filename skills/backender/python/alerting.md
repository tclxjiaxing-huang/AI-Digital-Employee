# Python 监控与告警规范

基于 Prometheus + Grafana 的监控埋点和告警机制。

## 何时使用

- 配置 Python 应用监控埋点
- 设置告警规则和阈值
- 排查线上问题

---

## 一、监控埋点

### Prometheus Client

```python
from prometheus_client import Counter, Histogram, Gauge, generate_latest
from fastapi import FastAPI, Response

app = FastAPI()

# 计数器
REQUEST_COUNT = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

# 直方图（延迟分布）
REQUEST_LATENCY = Histogram(
    'http_request_duration_seconds',
    'HTTP request latency',
    ['method', 'endpoint'],
    buckets=(0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0)
)

# Gauge（当前值）
ACTIVE_CONNECTIONS = Gauge(
    'active_connections',
    'Number of active connections'
)
```

### 中间件埋点

```python
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
import time

class PrometheusMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        response = await call_next(request)
        
        duration = time.time() - start_time
        REQUEST_COUNT.labels(
            method=request.method,
            endpoint=request.url.path,
            status=response.status_code
        ).inc()
        REQUEST_LATENCY.labels(
            method=request.method,
            endpoint=request.url.path
        ).observe(duration)
        
        return response
```

### 端点暴露

```python
@app.get("/metrics")
async def metrics():
    return Response(
        content=generate_latest(),
        media_type="text/plain"
    )

@app.get("/health")
async def health():
    return {"status": "healthy"}
```

---

## 二、告警规则

### 告警分类

| 级别 | 说明 | 处理时效 |
|------|------|----------|
| P0 | 服务不可用 | 5 分钟内 |
| P1 | 核心功能异常 | 15 分钟内 |
| P2 | 非核心功能异常 | 1 小时内 |
| P3 | 性能下降/警告 | 下个工作日 |

### 告警阈值配置

```yaml
# prometheus_alerts.yml
groups:
  - name: python-alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.01
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "High error rate"

      - alert: HighLatency
        expr: histogram_quantile(0.95, http_request_duration_seconds) > 1
        for: 5m
        labels:
          severity: warning

      - alert: ServiceDown
        expr: up{job="python-service"} == 0
        for: 1m
        labels:
          severity: critical
```

---

## 三、日志告警

### 日志级别使用

```python
import logging

logger = logging.getLogger(__name__)

def create_user(request):
    logger.info(f"创建用户: username={request.username}")
    
    try:
        user = user_service.create(request)
        logger.info(f"用户创建成功: id={user.id}")
        return user
    except DuplicateError:
        logger.warning(f"用户名重复: username={request.username}")
        raise
    except Exception as e:
        logger.error(f"创建用户失败: username={request.username}", exc_info=True)
        raise
```

### 告警日志特征

- `WARNING` + 业务异常 = 需要关注
- `ERROR` + 堆栈 = 立即处理
- 结构化日志便于监控采集

---

## 四、通知配置

### 告警通知格式

```
【P1 告警】Python 服务异常

服务: python-user-service
���境: production
时间: 2024-01-15 10:30:00
指标: 错误率 3.2% (阈值 1%)
持续: 5 分钟
负责人: @xxx
```

### 通知渠道

| 渠道 | 用途 |
|------|------|
| 企业微信 | P0/P1 |
| 钉钉 | P2/P3 |
| 邮件 | 日报汇总 |
