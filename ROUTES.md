# 📋 所有 App 路由页面访问指南

## 🚀 项目端口映射

根据启动信息，各项目的端口如下：
- **next-agent**: http://localhost:3000
- **next**: http://localhost:3001
- **next-openai-telemetry**: http://localhost:3002
- **next-openai**: http://localhost:3003 ⭐ (功能最全)
- **next-openai-rate-limits**: http://localhost:3004
- **next-openai-kasada-bot-protection**: http://localhost:3005
- **next-google-vertex**: http://localhost:3006
- **ai-core-e2e-next-server**: http://localhost:3007
- **next-openai-pages**: http://localhost:3008
- **next-langchain**: http://localhost:3009
- **next-fastapi**: http://localhost:3010
- **nuxt-openai**: http://localhost:3000 (Nuxt.js)
- **sveltekit-openai**: http://localhost:5174
- **AI SDK DevTools**: http://localhost:5173

---

## 📁 next-openai (http://localhost:3003) ⭐ 功能最全

### 基础聊天
- `/` - 基础聊天界面
- `/completion` - 文本补全示例
- `/completion-rsc` - RSC 文本补全
- `/stream-ui` - UI 流式响应
- `/stream-object` - 对象流式生成

### OpenAI 功能演示
- `/chat-openai-web-search` - OpenAI 网络搜索
- `/chat-openai-shell` - OpenAI Shell 工具
- `/chat-openai-local-shell` - OpenAI 本地 Shell
- `/chat-openai-code-interpreter` - OpenAI 代码解释器
- `/chat-openai-file-search` - OpenAI 文件搜索
- `/chat-openai-image-generation` - OpenAI 图像生成
- `/chat-openai-image-generation-custom-tool` - 自定义图像生成工具
- `/chat-openai-apply-patch` - 应用补丁
- `/chat-openai-pdf-fetch-custom-tool` - PDF 获取自定义工具
- `/chat-openai-smooth-stream` - 平滑流式响应
- `/chat-openai-responses` - OpenAI Responses API

### Anthropic 功能演示
- `/chat-anthropic-tools` - Anthropic 工具调用
- `/chat-anthropic-web-search` - Anthropic 网络搜索
- `/chat-anthropic-web-fetch` - Anthropic 网络获取
- `/chat-anthropic-code-execution` - Anthropic 代码执行
- `/chat-anthropic-mcp` - Anthropic MCP
- `/chat-anthropic-microsoft` - Anthropic Microsoft
- `/chat-anthropic-programmatic-tool-calling` - 编程式工具调用
- `/chat-anthropic-tool-search` - 工具搜索

### 其他提供商
- `/chat-deepseek-tools` - DeepSeek 工具
- `/chat-xai-web-search` - XAI 网络搜索
- `/bedrock` - Amazon Bedrock

### MCP (Model Context Protocol)
- `/mcp` - MCP 基础示例
- `/mcp-elicitation` - MCP 引导示例
- `/mcp-with-auth` - MCP 认证示例
- `/mcp-zapier` - MCP Zapier 集成

### useChat Hook 示例
- `/use-chat-tools` - 工具调用
- `/use-chat-streaming-tool-calls` - 流式工具调用
- `/use-chat-persistence` - 持久化聊天
- `/use-chat-persistence/[id]` - 持久化聊天（带 ID）
- `/use-chat-persistence-single-message` - 单消息持久化
- `/use-chat-persistence-single-message/[id]` - 单消息持久化（带 ID）
- `/use-chat-persistence-metadata` - 持久化元数据
- `/use-chat-persistence-metadata/[chatId]` - 持久化元数据（带 ID）
- `/use-chat-resilient-persistence` - 弹性持久化
- `/use-chat-resilient-persistence/[id]` - 弹性持久化（带 ID）
- `/use-chat-resume` - 恢复聊天
- `/use-chat-resume/[id]` - 恢复聊天（带 ID）
- `/use-chat-reasoning` - 推理功能
- `/use-chat-reasoning-tools` - 推理工具
- `/use-chat-throttle` - 节流功能
- `/use-chat-shared-context` - 共享上下文
- `/use-chat-sources` - 来源显示
- `/use-chat-custom-sources` - 自定义来源
- `/use-chat-data-ui-parts` - 数据 UI 部分
- `/use-chat-image-output` - 图像输出
- `/use-chat-message-metadata` - 消息元数据
- `/use-chat-human-in-the-loop` - 人工介入
- `/use-chat-direct-transport` - 直接传输
- `/use-chat-attachments` - 附件功能
- `/use-chat-attachments-append` - 追加附件
- `/use-chat-attachments-url` - URL 附件

### useCompletion Hook 示例
- `/use-completion-server-side-multi-step` - 服务端多步补全
- `/use-completion-throttle` - 补全节流

### useObject Hook 示例
- `/use-object` - 对象生成
- `/use-object-expense-tracker` - 费用追踪器
- `/use-object-valibot` - Valibot 验证

### 其他功能
- `/dynamic-tools` - 动态工具
- `/generate-image` - 图像生成

### 测试页面
- `/test-openai-responses` - 测试 OpenAI Responses
- `/test-openai-responses-mcp` - 测试 OpenAI Responses MCP
- `/test-openai-responses-mcp-approval` - 测试 OpenAI Responses MCP 审批
- `/test-openai-file-search` - 测试文件搜索
- `/test-openai-code-interpreter-annotation-download` - 测试代码解释器注释下载
- `/test-azure-code-interpreter-annotation-download` - 测试 Azure 代码解释器
- `/test-azure-image-generation` - 测试 Azure 图像生成
- `/test-azure-web-search-preview` - 测试 Azure 网络搜索预览
- `/test-xai` - 测试 XAI
- `/test-cohere` - 测试 Cohere
- `/test-google` - 测试 Google
- `/test-groq` - 测试 Groq
- `/test-mistral` - 测试 Mistral
- `/test-perplexity` - 测试 Perplexity
- `/test-tool-approval` - 测试工具审批
- `/test-tool-approval-dynamic` - 测试动态工具审批
- `/test-weather-valibot` - 测试天气 Valibot
- `/test-invalid-tool-call` - 测试无效工具调用

---

## 📁 next (http://localhost:3001)

- `/` - 首页
- `/chat/[chatId]` - 聊天页面（动态路由）

---

## 📁 next-langchain (http://localhost:3009)

- `/` - 首页
- `/completion` - 文本补全
- `/langgraph` - LangGraph 示例
- `/createAgent` - 创建 Agent
- `/custom-data` - 自定义数据
- `/hitl` - Human-in-the-Loop
- `/langsmith` - LangSmith 集成

---

## 📁 next-google-vertex (http://localhost:3006)

- `/` - 首页
- `/node` - Node.js 环境示例
- `/edge` - Edge 环境示例

---

## 📁 next-fastapi (http://localhost:3010)

- `/` - 首页
- `/01-chat-text` - 聊天文本示例
- `/02-chat-data` - 聊天数据示例
- `/03-chat-attachments` - 聊天附件示例

---

## 📁 next-openai-telemetry (http://localhost:3002)

- `/` - 首页（文本生成示例）

---

## 📁 next-openai-pages (http://localhost:3008)

使用 Pages Router，主要 API 路由：
- `/api/stream-text` - 流式文本
- `/api/generate-text` - 生成文本
- `/api/stream-chat` - 流式聊天
- `/api/generate-chat` - 生成聊天
- `/api/stream-object` - 流式对象
- `/api/generate-object` - 生成对象
- `/api/call-tool` - 调用工具

---

## 📁 next-agent (http://localhost:3000)

- `/` - 首页（Agent 示例）

---

## 📁 next-openai-rate-limits (http://localhost:3004)

- `/` - 首页（速率限制示例）

---

## 📁 next-openai-kasada-bot-protection (http://localhost:3005)

- `/` - 首页（Kasada 机器人保护示例）

---

## 📁 nuxt-openai (http://localhost:3000)

Nuxt.js 项目，使用 Vue.js 框架

---

## 📁 sveltekit-openai (http://localhost:5174)

SvelteKit 项目，使用 Svelte 框架

---

## 🛠️ AI SDK DevTools (http://localhost:5173)

开发工具界面，用于调试和监控 AI SDK 的使用

---

## 💡 使用建议

1. **主要示例项目**: `next-openai` (http://localhost:3003) 包含最全面的功能演示
2. **基础学习**: 从 `/` 首页开始，然后尝试 `/completion` 和 `/use-chat-tools`
3. **高级功能**: 探索 `/use-chat-persistence`、`/use-chat-reasoning` 等
4. **工具集成**: 查看 `/chat-openai-web-search`、`/mcp-elicitation` 等

---

## 📝 注意事项

- 所有项目已配置自定义 API 端点: `https://oneapi.sankuai.com/v1`
- 所有项目使用统一的 API key
- 部分功能需要额外的环境变量配置（如 Vercel OIDC Token、Blob Store 等）

