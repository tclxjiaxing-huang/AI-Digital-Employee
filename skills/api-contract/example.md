
### 接口名称

#### URL

- `POST` /img/translate/usage/limit

描述：

ContentType：`application/json`

#### 请求参数

##### Body Parameter

| 名称 | 类型 | 必填 | 最大长度 | 描述 | 示例值 |
| --- | --- | --- | --- | --- | --- |
| pointCode | String | 是 | - | 点位编码 |  |
| translateType | enum | 是 | - | img、chat、realtime、webpage | img |

#### 请求示例

```
{
    "pointCode": "string",
    "translateType": "img"
}
```

#### 响应参数

| 名称 | 类型 | 必填 | 最大长度 | 描述 | 示例值 |
| --- | --- | --- | --- | --- | --- |
| code | int | 否 | - |  |  |
| msg | String | 否 | - |  |  |
| data | object | 否 |  |  |  |
|   └ used | int | 否 | - | 已使用额度 |  |
|   └ total | int | 否 | - | 总额度 |  |
|   └ limited | boolean | 否 | - | 是否已达到限量 |  |

#### 响应示例

```
{
    "code": 0,
    "msg": "string",
    "data": {
        "used": 0,
        "total": 0,
        "limited": false
    }
}
```

#### 错误码

无
