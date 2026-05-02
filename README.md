# 心晴小窝

一个面向员工的私密 AI 陪伴 Web 原型，支持 `emotion` / `work` 两种模式切换。

## 当前实现

- Next.js App Router 项目骨架
- `emotion` / `work` 双路由页面
- 前端对话流与阶段结果卡片
- 中文 UI 文案安全恢复，避免终端编码污染源码
- 可持久化的 provider 设置页与 API
- AI provider 抽象层：`generate()` / `stream()` / `embed()`
- Prompt 分层：人格 Prompt / 模式 Prompt / 任务 Prompt
- Prisma 数据层接入，运行失败时回退到本地 JSON 存储
- Full 预留 Prisma 数据模型

## 启动

```bash
npm install
npm run dev
```

如果暂时没有配置模型服务，默认使用 `mock` provider，便于先跑通页面和闭环。

默认会优先尝试 Prisma 数据层；如果当前环境无法执行 Prisma schema engine，代码会自动回退到 `data/store.json` 和 `data/settings.json`，不阻塞 Mini 闭环演示。

## Provider 配置

在 `.env.local` 里配置：

```bash
AI_PROVIDER_KIND="mock"
AI_PROVIDER_MODEL="claude-3-5-sonnet-latest"
AI_PROVIDER_BASE_URL=""
AI_PROVIDER_API_KEY=""
AI_PROVIDER_SOURCE="environment"
```

当你切到 `anthropic-compatible` 时，请提供：

- `AI_PROVIDER_BASE_URL`
- `AI_PROVIDER_API_KEY`
- `AI_PROVIDER_MODEL`

也可以直接在应用内的 `AI 设置` 面板或 [`/settings`](http://localhost:3000/settings) 页面里切换：

- provider 类型
- key 来源
- `base_url`
- `api_key`
- `model`
- embeddings 路径

## 历史会话

Mini 当前支持：

- 历史会话列表
- 重新打开历史 conversation
- 恢复消息流与最近一次阶段总结
- 根据会话模式自动落在 `/emotion` 或 `/work`

当前仍是单机单用户假设：

- 新设备默认视为新用户
- 不做跨设备历史迁移
- 数据保存在当前设备本地

## Figma 双轨

项目内置了 [`/figma`](http://localhost:3000/figma) 页面，用来固定第一版 Figma 双轨节奏：

- 浏览器页面作为交互真相源
- 首页、情绪版、工作版、设置页作为关键同步目标
- Figma 先承担视觉打磨和评审用途

## 目录

- `app/`: 页面与 API 路由
- `components/`: 前端模块
- `lib/ai/`: provider 抽象、路由、编排、解析
- `lib/prompts/`: Prompt 分层
- `lib/db/`: Mini 持久化
- `prisma/`: Full 版本数据库模型预留
