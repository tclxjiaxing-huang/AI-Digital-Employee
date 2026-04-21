# [模块名称] 模块索引

> 模块索引是人和 AI 进入该模块的第一入口。每次开发前先更新本文件，再开始设计和编码。

## 1. 模块信息

| 字段         | 内容                 |
| ------------ | -------------------- |
| 模块名称     | `[order]`            |
| 所属领域     | `[交易域]`           |
| 当前状态     | `[草案/有效/废弃中]` |
| 模块负责人   | `[姓名/角色]`        |
| 最近更新时间 | `[YYYY-MM-DD]`       |
| 关联接口文档 | `interfaces.md`      |
| Runtime 文档 | `[runtime-manifest.yaml / docs/runtime/local-startup.md / N/A]` |

## 2. 模块职责

### 2.1 负责范围

- `[负责能力 1]`
- `[负责能力 2]`
- `[负责能力 3]`

### 2.2 不负责范围

- `[明确不处理的能力 1]`
- `[明确不处理的能力 2]`

## 3. 代码入口与统一出口

### 3.1 对外代码入口

| 类型          | 名称                  | 文件                                         | 说明                 |
| ------------- | --------------------- | -------------------------------------------- | -------------------- |
| Facade/Module | `[OrderFacade]`       | `api/OrderFacade.java`                       | `[模块唯一公开入口]` |
| HTTP 入口     | `[OrderController]`   | `interfaces/http/order_controller.py`        | `[前端请求入口]`     |
| Consumer 入口 | `[OrderPaidConsumer]` | `interfaces/consumer/order_paid_consumer.go` | `[事件消费入口]`     |

### 3.2 统一出口

| 类型                | 名称                      | 文件                                                      | 说明                 |
| ------------------- | ------------------------- | --------------------------------------------------------- | -------------------- |
| 响应 DTO            | `[OrderDTO]`              | `api/dto/order_dto.ts`                                    | `[对外返回模型]`     |
| 领域事件            | `[OrderCreatedEvent]`     | `domain/events/order_created.py`                          | `[领域内事件出口]`   |
| 集成事件/三方适配器 | `[PaymentGatewayAdapter]` | `infrastructure/integration/payment_gateway_adapter.java` | `[对外系统交互出口]` |

## 4. 公开方法清单

| 方法                      | 类型          | 输入                     | 输出               | 错误           | 调用方           | 实现位置                                         |
| ------------------------- | ------------- | ------------------------ | ------------------ | -------------- | ---------------- | ------------------------------------------------ |
| `[createOrder]`           | `command`     | `[CreateOrderCommand]`   | `[OrderDTO]`       | `[1001, 3001]` | `[前端下单页]`   | `application/create_order_service.py`            |
| `[getOrderDetail]`        | `query`       | `[GetOrderDetailQuery]`  | `[OrderDetailDTO]` | `[3004]`       | `[订单详情页]`   | `application/get_order_detail_service.py`        |
| `[handlePaymentCallback]` | `integration` | `[PaymentCallbackEvent]` | `[void]`           | `[5001]`       | `[支付网关回调]` | `application/handle_payment_callback_service.py` |

## 5. 前端交互接口摘要

| 接口         | 路径或主题              | 方法/协议     | 鉴权             | 关联方法           | 说明             |
| ------------ | ----------------------- | ------------- | ---------------- | ------------------ | ---------------- |
| `[创建订单]` | `[/api/v1/orders]`      | `[POST/HTTP]` | `[Bearer Token]` | `[createOrder]`    | `[用户创建订单]` |
| `[订单详情]` | `[/api/v1/orders/{id}]` | `[GET/HTTP]`  | `[Bearer Token]` | `[getOrderDetail]` | `[查询订单详情]` |

## 6. 第三方交互摘要

| 系统         | 方向     | 端点或主题                   | 协议             | 关联方法                  | 关键约束                           |
| ------------ | -------- | ---------------------------- | ---------------- | ------------------------- | ---------------------------------- |
| `[支付网关]` | `[出站]` | `[POST /payments]`           | `[HTTP]`         | `[requestPayment]`        | `[3s 超时，失败重试 2 次，需幂等]` |
| `[支付网关]` | `[入站]` | `[/api/v1/payment/callback]` | `[HTTP/Webhook]` | `[handlePaymentCallback]` | `[验签 + 去重]`                    |
| `[消息平台]` | `[出站]` | `[order.created]`            | `[MQ]`           | `[publishOrderCreated]`   | `[至少一次投递]`                   |

## 7. 依赖关系

### 7.1 模块依赖

| 依赖模块/系统 | 依赖入口            | 用途         | 禁止事项                        |
| ------------- | ------------------- | ------------ | ------------------------------- |
| `[inventory]` | `[InventoryFacade]` | `[锁库存]`   | `[禁止直接调用对方 repository]` |
| `[payment]`   | `[PaymentFacade]`   | `[发起支付]` | `[禁止直接写对方表]`            |

### 7.2 基础设施依赖

- `[MySQL: 订单主表、明细表]`
- `[Redis: 订单幂等键、短期缓存]`
- `[MQ: order.created]`

## 8. 关键约束

- `[约束 1：订单创建与库存预占必须保持同一业务语义]`
- `[约束 2：支付回调必须幂等消费]`
- `[约束 3：对外错误码遵循 rules/common/api.md]`

## 9. 热点文件

| 场景         | 文件                                                      | 说明                     |
| ------------ | --------------------------------------------------------- | ------------------------ |
| 新增 command | `application/create_order_service.py`                     | `[新增下单逻辑优先入口]` |
| 改前端接口   | `interfaces/http/order_controller.py`                     | `[HTTP 路由与参数映射]`  |
| 改三方适配   | `infrastructure/integration/payment_gateway_adapter.java` | `[支付网关适配层]`       |

## 10. 变更记录

| 日期           | 变更人   | 变更内容               |
| -------------- | -------- | ---------------------- |
| `[YYYY-MM-DD]` | `[姓名]` | `[初始化模块索引模板]` |

## 11. 开发前检查清单

- [ ] 本次需求涉及的公开方法已列入公开方法清单
- [ ] 本次需求涉及的前端接口已写入前端交互接口摘要
- [ ] 本次需求涉及的第三方交互已写入第三方交互摘要
- [ ] 关联的 `interfaces.md` 已同步更新
- [ ] 若涉及本地启动、联调、冒烟或 E2E，已补充 Runtime 文档路径与模式说明
- [ ] 模块入口、模块出口和依赖方向已确认
