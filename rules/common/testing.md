# 测试要求

## 最低测试覆盖率：80%

测试类型（全部必须）：

1. **单元测试** - 独立函数、工具、组件
2. **集成测试** - API 端点、数据库操作
3. **端到端测试** - 关键用户流程（按语言选择框架）

## 测试驱动开发

必须遵循的工作流程：

1. 先写测试（RED）
2. 运行测试 - 应该**失败**
3. 编写最小实现（GREEN）
4. 运行测试 - 应该**通过**
5. 重构（IMPROVE）
6. 验证覆盖率（>= 80%）

## 测试失败排查

1. 使用 **test-engineer** agent
2. 检查测试隔离
3. 验证 mock 是否正确
4. 修复实现，而非测试（除非测试本身错误）

## Agent 支持

- **test-engineer** - 新功能时**主动**使用，执行 TDD、补齐测试和排查失败

## 测试结构（AAA 模式）

优先使用 Arrange-Act-Assert 结构：

```typescript
test('正确计算相似度', () => {
  // Arrange（准备）
  const vector1 = [1, 0, 0]
  const vector2 = [0, 1, 0]

  // Act（行动）
  const similarity = calculateCosineSimilarity(vector1, vector2)

  // Assert（断言）
  expect(similarity).toBe(0)
})
```

### 测试命名

使用描述性名称说明被测行为：

```typescript
test('没有市场匹配查询时返回空数组', () => {})
test('API 密钥缺失时抛出错误', () => {})
test('Redis 不可用时回退到子串搜索', () => {})
```
