# 心晴小窝架构草案

## 1. 架构目标

构建一个可插拔 AI provider、支持阶段总结、支持情绪版与工作版切换的 Web 应用架构。

## 2. 高层结构

```mermaid
flowchart LR
  UI[Web UI] --> API[App API]
  API --> Router[Mode Router]
  Router --> Prompt[Prompt Builder]
  Prompt --> Provider[AI Provider Layer]
  Provider --> Model[Anthropic-compatible / Custom Model]
  API --> DB[(PostgreSQL)]
  API --> Memory[(Long-term Memory Reserved)]
```

## 3. 请求流

1. 用户在前端选择 `emotion` 或 `work`
2. 用户输入文本或选择阶段范围
3. 后端根据模式路由到对应 prompt
4. provider 层调用指定模型
5. 结果被解析成结构化输出
6. 保存到数据库
7. 前端渲染总结卡片

## 4. AI Provider 层

Provider 层需要统一封装：

- `generate()`
- `stream()`
- `embed()`

支持的来源：

- 公司内部中转站
- Anthropic-compatible endpoint
- 用户自带 key
- 本地环境变量
- 本地部署 custom model

## 5. 数据模型草案

### 5.1 基础实体

- `User`
- `Conversation`
- `Message`
- `VersionMode`
- `StageSummary`

### 5.2 工作相关实体

- `WorkTimeline`
- `TimelineNode`
- `WorkGoal`

### 5.3 情绪相关实体

- `EmotionSnapshot`
- `EmotionTheme`
- `RecoveryPattern`

### 5.4 Full 扩展实体

- `MemoryItem`
- `PreferenceProfile`
- `GrowthAxis`
- `Milestone`

## 6. 状态管理

前端需要维护：

- 当前版本
- 当前会话
- 阶段范围
- 输入草稿
- 输出结果

后端需要维护：

- 用户模式偏好
- 阶段总结历史
- timeline 历史
- 长期记忆索引

## 7. 风险控制

- 人格 prompt 漂移
- 阶段总结过重
- provider 配置不统一
- 上下文太长导致输出失焦
- 版本切换只是 UI，不是语义切换

