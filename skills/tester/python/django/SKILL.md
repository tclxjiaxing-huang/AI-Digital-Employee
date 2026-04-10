# Django Testing

使用 pytest、Django 测试客户端进行 Django 测试。

## 测试结构

```
tests/
├── conftest.py                 # 共享 fixtures
├── unit/
│   ├── test_models.py
│   └── test_services.py
├── integration/
│   └── test_api.py
```

## 单元测试

```python
@pytest.mark.django_db
def test_create_user():
    user = User.objects.create_user(
        username='test',
        email='test@example.com',
        password='test123'
    )
    assert user.pk is not None
    assert user.check_password('test123')
```

## API 测试

```python
@pytest.mark.django_db
def test_create_product(api_client):
    response = api_client.post('/api/v1/products/', {
        'name': 'Test Product',
        'price': '99.99'
    })
    assert response.status_code == 201
    assert response.data['name'] == 'Test Product'
```

## Fixtures

```python
@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def user(db):
    return User.objects.create_user(
        username='testuser',
        email='test@example.com',
        password='testpass123'
    )
```

## 覆盖率

```bash
pytest --cov=myapp --cov-report=html
```
