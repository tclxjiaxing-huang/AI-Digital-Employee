# Go 监控与告警规范

基于 Prometheus + Grafana 的监控埋点和告警机制。

## 何时使用

- 配置 Go 应用监控埋点
- 设置告警规则和阈值
- 排查线上问题

---

## 一、监控埋点

### Prometheus Client

```go
import (
    "github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promhttp"
    "net/http"
)

var (
    httpRequestsTotal = prometheus.NewCounterVec(
        prometheus.CounterOpts{
            Name: "http_requests_total",
            Help: "Total HTTP requests",
        },
        []string{"method", "endpoint", "status"}
    )
    
    httpRequestDuration = prometheus.NewHistogramVec(
        prometheus.HistogramOpts{
            Name:    "http_request_duration_seconds",
            Help:    "HTTP request latency",
            Buckets: []float64{0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0},
        },
        []string{"method", "endpoint"}
    )
    
    activeConnections = prometheus.NewGauge(
        prometheus.GaugeOpts{
            Name: "active_connections",
            Help: "Number of active connections",
        }
    )
)

func init() {
    prometheus.MustRegister(httpRequestsTotal, httpRequestDuration, activeConnections)
}
```

### Gin 中间件埋点

```go
import (
    "github.com/gin-gonic/gin"
    "github.com/prometheus/client_golang/prometheus"
    "time"
)

func PrometheusMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        path := c.Request.URL.Path
        
        c.Next()
        
        duration := time.Since(start).Seconds()
        status := strconv.Itoa(c.Writer.Status())
        
        httpRequestsTotal.WithLabelValues(
            c.Request.Method,
            path,
            status,
        ).Inc()
        
        httpRequestDuration.WithLabelValues(
            c.Request.Method,
            path,
        ).Observe(duration)
    }
}
```

### 端点暴露

```go
import "github.com/prometheus/client_golang/prometheus/promhttp"

func main() {
    router := gin.Default()
    
    // Prometheus metrics
    router.GET("/metrics", gin.WrapH(promhttp.Handler()))
    
    // Health check
    router.GET("/health", func(c *gin.Context) {
        c.JSON(200, gin.H{"status": "healthy"})
    })
}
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
  - name: golang-alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.01
        for: 2m
        labels:
          severity: critical

      - alert: HighLatency
        expr: histogram_quantile(0.95, http_request_duration_seconds) > 1
        for: 5m
        labels:
          severity: warning

      - alert: ServiceDown
        expr: up{job="golang-service"} == 0
        for: 1m
        labels:
          severity: critical
```

---

## 三、日志告警

### 结构化日志

```go
import "github.com/sirupsen/logrus"

log := logrus.New()

func CreateUser(req *CreateUserRequest) (*User, error) {
    log.WithFields(logrus.Fields{
        "username": req.Username,
        "action":   "create_user",
    }).Info("开始创建用户")
    
    user, err := userRepo.Create(req)
    if err != nil {
        if errors.Is(err, ErrDuplicateUsername) {
            log.WithFields(logrus.Fields{
                "username": req.Username,
            }).Warn("用户名重复")
            return nil, err
        }
        log.WithFields(logrus.Fields{
            "username": req.Username,
            "error":    err,
        }).Error("创建用户失败")
        return nil, err
    }
    
    log.WithFields(logrus.Fields{
        "user_id": user.ID,
    }).Info("用户创建成功")
    
    return user, nil
}
```

### 告警日志特征

- `Warn` + 业务异常 = 需要关注
- `Error` + 堆栈 = 立即处理
- 包含 trace_id 便于链路追踪

---

## 四、通知配置

### 告警通知格式

```
【P1 告警】Go 服务异常

服务: golang-user-service
环境: production
时间: 2024-01-15 10:30:00
指标: P99 延迟 2.3s (阈值 1s)
持续: 5 分钟
负责人: @xxx
```

### 通知渠道

| 渠道 | 用途 |
|------|------|
| 企业微信 | P0/P1 |
| 钉钉 | P2/P3 |
| 邮件 | 日报汇总 |
