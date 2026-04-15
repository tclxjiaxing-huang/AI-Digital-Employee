# Python 安全

> 本文件继承 [common/security.md](../common/security.md)，包含 Python 特定内容。

## 密钥管理

使用环境变量，绝不硬编码密钥：

```python
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.environ["OPENAI_API_KEY"]  # 如果缺失则抛出 KeyError
```

生产环境使用密钥管理器（AWS Secrets Manager、HashiCorp Vault）。

## 输入校验

- 使用 Pydantic 进行请求数据验证
- 校验所有外部输入（用户输入、API 响应、文件内容）

## SQL 注入防护

- 使用参数化查询，绝不拼接用户输入到 SQL
- 推荐使用 ORM（SQLAlchemy）的参数化功能

```python
# 错误
query = f"SELECT * FROM users WHERE name = '{name}'"

# 正确
result = session.execute(
    text("SELECT * FROM users WHERE name = :name"),
    {"name": name}
)
```

## 认证和授权

- 使用成熟的认证库（python-jose、PyJWT）
- 使用 bcrypt 哈希密码，绝不使用 MD5/SHA1

## 安全扫描

- 使用 **bandit** 进行静态安全分析：
  ```bash
  bandit -r src/
  ```
- 使用 **safety** 检查依赖漏洞：
  ```bash
  safety check
  ```

## 错误处理

- 永远不要在生产环境暴露堆栈跟踪
- 记录详细错误日志用于调试
