# 心晴小窝

一个面向员工的私密 AI 陪伴 Web 原型，支持 `emotion` / `work` 两种模式切换。

## 当前实现

- Next.js App Router 项目骨架
- `emotion` / `work` 双路由页面
- 前端对话流与阶段结果卡片
- AI provider 抽象层：`generate()` / `stream()` / `embed()`
- Prompt 分层：人格 Prompt / 模式 Prompt / 任务 Prompt
- Mini 版本地 JSON 持久化
- Full 预留 Prisma 数据模型

## 启动

```bash
npm install
npm run dev
```

如果暂时没有配置模型服务，默认使用 `mock` provider，便于先跑通页面和闭环。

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

## 目录

- `app/`: 页面与 API 路由
- `components/`: 前端模块
- `lib/ai/`: provider 抽象、路由、编排、解析
- `lib/prompts/`: Prompt 分层
- `lib/db/`: Mini 持久化
- `prisma/`: Full 版本数据库模型预留
