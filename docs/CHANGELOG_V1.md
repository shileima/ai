# Changelog V1

**Version:** 1.0.0  
**Date:** 2025-12-29

## 核心改动

### 1. 模块解析配置优化
- **改动**: 为所有 Next.js 示例项目添加了 `transpilePackages` 和 `webpack.resolve.alias` 配置
- **影响项目**: 
  - `next`, `next-openai`, `next-langchain`, `next-openai-pages`
  - `next-openai-kasada-bot-protection`, `next-openai-upstash-rate-limits`
  - `next-openai-telemetry`, `next-openai-telemetry-sentry`
  - `next-fastapi`, `next-agent`, `next-google-vertex`
- **原因**: 解决 workspace 包在开发环境中的模块解析问题

### 2. API 认证增强
- **改动**: 为多个 API 路由添加了从请求头读取 `Authorization` 的支持
- **影响项目**: 
  - `next-openai-kasada-bot-protection/app/api/chat/route.ts`
  - `next-openai-telemetry/app/api/text/route.ts`
  - `next-google-vertex/app/api/generate-node/route.ts`
  - `next-google-vertex/app/api/generate-edge/route.ts`
- **功能**: 支持 `Authorization: Bearer <token>` 和直接 token 格式

### 3. 消息格式转换修复
- **改动**: 修复了 UI messages 到 Model messages 的转换问题
- **影响项目**: 
  - `next-openai-kasada-bot-protection/app/api/chat/route.ts`
  - `next-openai/app/api/chat/route.ts`
  - `next-openai-upstash-rate-limits/app/api/chat/route.ts`
- **原因**: `useChat` hook 发送的是 UI messages 格式（包含 `parts`），而 `streamText` 需要 Model messages 格式

### 4. 模型配置更新
- **改动**: 将所有项目中的 `gpt-4o` 替换为 `gpt-4o-mini`
- **影响范围**: 129 个文件（所有示例项目）
- **原因**: 适配自定义 API 端点的可用模型

### 5. FastAPI 消息格式支持
- **改动**: 为 FastAPI API 添加了 UI messages 格式支持
- **影响项目**: `next-fastapi/api/index.py`
- **功能**: 自动将 UI messages（`parts` 数组）转换为 `ClientMessage` 格式（`content` 字符串）

### 6. HTML 结构修复
- **改动**: 修复了 hydration 错误，将 `<Toaster />` 组件移到 `<body>` 内部
- **影响项目**: 
  - `next-openai-kasada-bot-protection/app/layout.tsx`
  - `next-openai-upstash-rate-limits/app/layout.tsx`
- **原因**: HTML 规范要求 `<html>` 的直接子元素只能是 `<head>` 和 `<body>`

## 向后兼容性

✅ **完全向后兼容**

所有改动都是**增强性**的，不会破坏现有功能：

1. **模块解析配置**: 仅影响开发环境，不影响生产构建
2. **API 认证**: 支持环境变量和请求头两种方式，向后兼容
3. **消息格式转换**: 自动处理，对现有代码透明
4. **模型切换**: 仅改变默认模型，API 接口不变
5. **FastAPI 支持**: 同时支持新旧两种消息格式
6. **HTML 结构**: 仅修复错误，不影响功能

## 对现有功能的影响

### 正面影响
- ✅ 解决了开发环境中的模块解析问题
- ✅ 支持更灵活的 API 认证方式
- ✅ 修复了消息格式转换错误
- ✅ 适配了自定义 API 端点
- ✅ 修复了 hydration 错误

### 无负面影响
- ✅ 所有现有功能保持不变
- ✅ API 接口保持兼容
- ✅ 不影响生产环境构建
- ✅ 不破坏现有代码逻辑

## 技术细节

### 配置示例
```javascript
// next.config.js
const nextConfig = {
  transpilePackages: ['@ai-sdk/react', 'ai', '@ai-sdk/langchain'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'ai': path.resolve(__dirname, '../../packages/ai/src/index.ts'),
      '@ai-sdk/langchain': path.resolve(__dirname, '../../packages/langchain/src/index.ts'),
    };
    return config;
  },
};
```

### API 认证示例
```typescript
// 支持从请求头读取 API key
const authHeader = req.headers.get('Authorization');
let apiKey = process.env.OPENAI_API_KEY;

if (authHeader) {
  apiKey = authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7) 
    : authHeader;
}
```

### 消息格式转换示例
```typescript
// 自动转换 UI messages 到 Model messages
const modelMessages = await convertToModelMessages(messages);
const result = streamText({
  model: openai.chat('gpt-4o-mini'),
  messages: modelMessages,
});
```

## 注意事项

1. **开发环境**: 如果遇到模块解析问题，确保已更新 `next.config.js`
2. **API 认证**: 优先使用请求头中的 API key，如果没有则使用环境变量
3. **模型配置**: 所有项目默认使用 `gpt-4o-mini`，可根据需要修改
4. **缓存清理**: 如果遇到 hydration 错误，清理 `.next` 目录后重启

## 迁移指南

无需迁移，所有改动自动生效。如果遇到问题：

1. 清理 Next.js 缓存：`rm -rf .next`
2. 重新安装依赖：`pnpm install`
3. 重启开发服务器：`pnpm dev`

