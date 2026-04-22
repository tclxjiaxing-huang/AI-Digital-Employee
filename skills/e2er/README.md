# e2er

`e2er` 是本仓库的端到端测试技能入口，用于统一多端客户端的 E2E 测试设计、实现与报告输出。

## 覆盖范围

- Web
- H5
- iOS
- Android
- 小程序
- Electron

## 使用方式

1. 先阅读 [SKILL.md](./SKILL.md)。
2. 再按目标端加载：
   - `rules/common/e2e-environment.md`
   - `rules/common/e2e-testing.md`
   - `rules/common/testing.md`
   - `rules/<平台>/testing.md`
3. 需要委派时由主会话调用 [agents/e2e-tester.md](../../agents/e2e-tester.md)。

## 交付重点

- `e2e-spec.yaml`
- 关键用户流程场景矩阵
- 自动化脚本或执行方案
- `e2e-report.md`
- `e2e-result.json`
- 未覆盖风险与阻塞项说明
