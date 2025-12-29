# 通信机制分析文档

## 概述

本项目主要使用 **SSE (Server-Sent Events)** 和 **HTTP 流式传输** 实现实时通信，而非传统的 WebSocket。本文档详细分析各种通信机制的建立、消息格式和通信流程。

---

## 1. SSE (Server-Sent Events) 通信机制

### 1.1 SSE 连接建立

#### 服务端实现

**位置**: `packages/devtools/src/viewer/server.ts`

```typescript
// SSE endpoint for real-time updates
app.get('/api/events', c => {
  return streamSSE(c, async stream => {
    const clientId = crypto.randomUUID();
    
    // 创建客户端包装器
    const client: SSEClient = {
      id: clientId,
      controller: null as unknown as ReadableStreamDefaultController<string>,
    };
    
    // 发送初始连接消息
    await stream.writeSSE({
      event: 'connected',
      data: JSON.stringify({ clientId }),
    });
    
    // 注册客户端用于广播
    sseClients.add(client);
    
    // 保持连接活跃的心跳机制
    const heartbeat = setInterval(async () => {
      try {
        await stream.writeSSE({
          event: 'heartbeat',
          data: JSON.stringify({ time: Date.now() }),
        });
      } catch {
        clearInterval(heartbeat);
      }
    }, 30000);
    
    // 等待客户端断开连接
    try {
      while (true) {
        await stream.sleep(1000);
      }
    } finally {
      clearInterval(heartbeat);
      sseClients.delete(client);
    }
  });
});
```

#### 客户端实现

**位置**: `packages/mcp/src/tool/mcp-sse-transport.ts`

```typescript
async start(): Promise<void> {
  // 建立 SSE 连接
  const response = await fetch(this.url.href, {
    headers: {
      Accept: 'text/event-stream',
      'mcp-protocol-version': LATEST_PROTOCOL_VERSION,
    },
    signal: this.abortController?.signal,
  });
  
  // 处理 SSE 流
  const stream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream());
  
  const reader = stream.getReader();
  
  // 处理事件
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const { event, data } = value;
    
    if (event === 'endpoint') {
      // 接收到端点信息，连接建立成功
      this.endpoint = new URL(data, this.url);
      this.connected = true;
    } else if (event === 'message') {
      // 处理消息
      const message = JSONRPCMessageSchema.parse(JSON.parse(data));
      this.onmessage?.(message);
    }
  }
}
```

### 1.2 SSE 消息发送

```typescript
async send(message: JSONRPCMessage): Promise<void> {
  // 通过 POST 请求发送消息到端点
  const response = await fetch(this.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'mcp-protocol-version': LATEST_PROTOCOL_VERSION,
    },
    body: JSON.stringify(message),
  });
  
  // 处理响应
  if (!response.ok) {
    throw new MCPClientError({
      message: `HTTP ${response.status}: ${await response.text()}`,
    });
  }
}
```

### 1.3 SSE 消息格式

SSE 消息遵循标准格式：

```
event: <event-name>
data: <json-data>

```

示例：
```
event: connected
data: {"clientId":"uuid-here"}

event: message
data: {"jsonrpc":"2.0","method":"tools/list","params":{}}

event: heartbeat
data: {"time":1234567890}
```

---

## 2. HTTP 流式传输（MCP）

### 2.1 HTTP 传输连接建立

**位置**: `packages/mcp/src/tool/mcp-http-transport.ts`

```typescript
async start(): Promise<void> {
  this.abortController = new AbortController();
  
  // 启动入站 SSE 连接（用于接收消息）
  void this.openInboundSse();
}

private async openInboundSse(): Promise<void> {
  // 建立入站 SSE 连接
  const response = await fetch(this.url.href, {
    method: 'GET',
    headers: {
      Accept: 'text/event-stream',
      'mcp-protocol-version': LATEST_PROTOCOL_VERSION,
    },
    signal: this.abortController?.signal,
  });
  
  // 处理 SSE 流
  const stream = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream());
  
  const reader = stream.getReader();
  
  // 处理入站消息
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    if (value.event === 'message') {
      const message = JSONRPCMessageSchema.parse(JSON.parse(value.data));
      this.onmessage?.(message);
    }
  }
}
```

### 2.2 HTTP 消息发送

```typescript
async send(message: JSONRPCMessage): Promise<void> {
  const response = await fetch(this.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'mcp-protocol-version': LATEST_PROTOCOL_VERSION,
    },
    body: JSON.stringify(message),
  });
  
  // 处理响应
  const contentType = response.headers.get('content-type') || '';
  
  if (contentType.includes('application/json')) {
    // JSON 响应
    const data = await response.json();
    const messages = Array.isArray(data) ? data : [data];
    for (const m of messages) this.onmessage?.(m);
  } else if (contentType.includes('text/event-stream')) {
    // SSE 流式响应
    // 处理流式数据...
  }
}
```

---

## 3. UI Message Stream 通信机制

### 3.1 流式响应建立

**位置**: `packages/ai/src/ui/http-chat-transport.ts`

```typescript
async sendMessages(options): Promise<ReadableStream<UIMessageChunk>> {
  // 发送 POST 请求
  const response = await fetch(api, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: options.chatId,
      messages: options.messages,
      trigger: options.trigger,
    }),
    signal: options.abortSignal,
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  // 处理流式响应
  return this.processResponseStream(response.body);
}
```

### 3.2 消息流处理

**位置**: `packages/ai/src/ui/default-chat-transport.ts`

```typescript
protected processResponseStream(
  stream: ReadableStream<Uint8Array>,
): ReadableStream<UIMessageChunk> {
  // 解析 JSON Event Stream
  return parseJsonEventStream({
    stream,
    schema: uiMessageChunkSchema,
  }).pipeThrough(
    new TransformStream({
      async transform(chunk, controller) {
        if (!chunk.success) {
          throw chunk.error;
        }
        controller.enqueue(chunk.value);
      },
    }),
  );
}
```

### 3.3 UI Message Stream 格式

流式响应使用 JSON Event Stream 格式：

```
0:{"type":"text-start","text":""}
0:{"type":"text-delta","text":"Hello"}
0:{"type":"text-delta","text":" World"}
0:{"type":"text-end"}
d:{"finishReason":"stop","usage":{"promptTokens":10,"completionTokens":2}}
```

**消息类型**:
- `0:` - 文本消息（text-start, text-delta, text-end）
- `9:` - 工具调用开始
- `a:` - 工具调用结果
- `d:` - 完成信息（finishReason, usage）

---

## 4. MCP (Model Context Protocol) 通信

### 4.1 MCP 服务器实现

**位置**: `examples/mcp/src/sse/server.ts`

```typescript
const mcpServer = new McpServer({
  name: 'example-server',
  version: '1.0.0',
});

let transport: SSEServerTransport;

// SSE 端点
app.get('/sse', async (req, res) => {
  transport = new SSEServerTransport('/messages', res);
  await mcpServer.connect(transport);
});

// 消息处理端点
app.post('/messages', async (req, res) => {
  await transport.handlePostMessage(req, res);
});
```

### 4.2 MCP 客户端实现

**位置**: `packages/mcp/src/tool/mcp-client.ts`

```typescript
class DefaultMCPClient implements MCPClient {
  async init(): Promise<this> {
    // 启动传输
    await this.transport.start();
    
    // 发送初始化请求
    const result = await this.request({
      request: {
        method: 'initialize',
        params: {
          protocolVersion: LATEST_PROTOCOL_VERSION,
          capabilities: this.clientCapabilities,
          clientInfo: this.clientInfo,
        },
      },
    });
    
    // 完成初始化握手
    await this.notification({
      method: 'notifications/initialized',
    });
    
    return this;
  }
}
```

### 4.3 JSON-RPC 消息格式

MCP 使用 JSON-RPC 2.0 协议：

**请求消息**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

**响应消息**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [...]
  }
}
```

**通知消息**:
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

---

## 5. 通信流程图

### 5.1 SSE 连接流程

```
客户端                   服务端
  |                        |
  |--- GET /api/events --->|
  |                        | 创建 SSE 连接
  |<-- event: connected --|
  |                        | 注册客户端
  |<-- event: heartbeat --| (每 30 秒)
  |                        |
  |--- POST /messages --->|
  |                        | 处理消息
  |<-- event: message ----|
  |                        |
```

### 5.2 HTTP 流式传输流程

```
客户端                   服务端
  |                        |
  |--- GET /sse --------->|
  |                        | 建立 SSE 连接
  |<-- event: endpoint ---|
  |                        |
  |--- POST /messages --->|
  |                        | 处理请求
  |<-- event: message ----| (通过 SSE)
  |                        |
```

### 5.3 UI Message Stream 流程

```
前端 (useChat)           后端 API
  |                        |
  |--- POST /api/chat --->|
  |   {messages, trigger} |
  |                        | 调用 AI 模型
  |<-- Stream Response ---|
  |   (text/event-stream) |
  |                        |
  | 解析 UIMessageChunk   |
  | 更新 UI 状态          |
  |                        |
```

---

## 6. 关键组件说明

### 6.1 ChatTransport 接口

**位置**: `packages/ai/src/ui/chat-transport.ts`

定义了消息传输的抽象接口：

```typescript
interface ChatTransport<UI_MESSAGE extends UIMessage> {
  // 发送消息并返回流式响应
  sendMessages(options): Promise<ReadableStream<UIMessageChunk>>;
  
  // 重连到现有流
  reconnectToStream(options): Promise<ReadableStream<UIMessageChunk> | null>;
}
```

### 6.2 MCPTransport 接口

**位置**: `packages/mcp/src/tool/mcp-transport.ts`

定义了 MCP 传输的抽象接口：

```typescript
interface MCPTransport {
  // 启动连接
  start(): Promise<void>;
  
  // 关闭连接
  close(): Promise<void>;
  
  // 发送消息
  send(message: JSONRPCMessage): Promise<void>;
  
  // 事件回调
  onmessage?: (message: JSONRPCMessage) => void;
  onerror?: (error: unknown) => void;
  onclose?: () => void;
}
```

### 6.3 消息处理流程

1. **发送阶段**:
   - `AbstractChat.sendMessage()` → `transport.sendMessages()`
   - 构建请求体（包含 messages, trigger, chatId）
   - 发送 HTTP POST 请求

2. **接收阶段**:
   - 接收 `text/event-stream` 响应
   - 解析 JSON Event Stream
   - 转换为 `UIMessageChunk` 对象
   - 更新 UI 状态

3. **处理阶段**:
   - `processUIMessageStream()` 处理流式数据
   - `readUIMessageStream()` 转换为完整的 `UIMessage`
   - 触发状态更新回调

---

## 7. 认证机制

### 7.1 OAuth 认证

**位置**: `packages/mcp/src/tool/oauth.ts`

```typescript
// 自动处理 OAuth 认证
if (response.status === 401 && this.authProvider) {
  const result = await auth(this.authProvider, {
    serverUrl: this.url,
    resourceMetadataUrl: this.resourceMetadataUrl,
  });
  
  if (result === 'AUTHORIZED') {
    // 重试请求
    return attempt(true);
  }
}
```

### 7.2 Bearer Token 认证

```typescript
// 从请求头读取 Authorization
const authHeader = req.headers.get('Authorization');
let apiKey = process.env.OPENAI_API_KEY;

if (authHeader) {
  if (authHeader.startsWith('Bearer ')) {
    apiKey = authHeader.substring(7);
  } else {
    apiKey = authHeader;
  }
}
```

---

## 8. 错误处理和重连机制

### 8.1 错误处理

```typescript
// 连接错误
this.transport.onerror = (error: Error) => {
  this.onError(error);
  this.setStatus({ status: 'error', error });
};

// 消息解析错误
try {
  const message = JSONRPCMessageSchema.parse(JSON.parse(data));
  this.onmessage?.(message);
} catch (error) {
  this.onerror?.(new MCPClientError({
    message: 'Failed to parse message',
    cause: error,
  }));
}
```

### 8.2 重连机制

**位置**: `packages/mcp/src/tool/mcp-http-transport.ts`

```typescript
private readonly reconnectionOptions = {
  initialReconnectionDelay: 1000,
  maxReconnectionDelay: 30000,
  reconnectionDelayGrowFactor: 1.5,
  maxRetries: 2,
};

// 自动重连逻辑
private async openInboundSse(): Promise<void> {
  try {
    // 建立连接...
  } catch (error) {
    if (this.inboundReconnectAttempts < this.reconnectionOptions.maxRetries) {
      const delay = Math.min(
        this.reconnectionOptions.initialReconnectionDelay *
          Math.pow(this.reconnectionOptions.reconnectionDelayGrowFactor, this.inboundReconnectAttempts),
        this.reconnectionOptions.maxReconnectionDelay
      );
      
      await new Promise(resolve => setTimeout(resolve, delay));
      this.inboundReconnectAttempts++;
      return this.openInboundSse();
    }
  }
}
```

---

## 9. 心跳机制

### 9.1 SSE 心跳

```typescript
// 每 30 秒发送一次心跳
const heartbeat = setInterval(async () => {
  try {
    await stream.writeSSE({
      event: 'heartbeat',
      data: JSON.stringify({ time: Date.now() }),
    });
  } catch {
    clearInterval(heartbeat);
  }
}, 30000);
```

### 9.2 连接保活

```typescript
// 保持连接活跃
try {
  while (true) {
    await stream.sleep(1000);
  }
} finally {
  clearInterval(heartbeat);
  sseClients.delete(client);
}
```

---

## 10. 总结

### 10.1 通信方式对比

| 通信方式 | 用途 | 协议 | 方向 |
|---------|------|------|------|
| SSE | 实时更新、MCP 消息接收 | HTTP GET + Event Stream | 服务端 → 客户端 |
| HTTP POST | 消息发送、API 调用 | HTTP POST + JSON | 客户端 → 服务端 |
| HTTP Stream | AI 响应流式传输 | HTTP POST + Event Stream | 服务端 → 客户端 |

### 10.2 关键特性

- ✅ **双向通信**: 通过 SSE (接收) + HTTP POST (发送) 实现
- ✅ **流式传输**: 使用 ReadableStream 和 Event Stream 格式
- ✅ **自动重连**: 支持连接断开后自动重连
- ✅ **心跳保活**: 定期发送心跳保持连接
- ✅ **错误处理**: 完善的错误处理和恢复机制
- ✅ **认证支持**: 支持 OAuth 和 Bearer Token 认证

### 10.3 为什么使用 SSE 而非 WebSocket？

1. **HTTP 兼容性**: SSE 基于 HTTP，更容易通过代理和防火墙
2. **自动重连**: 浏览器原生支持 SSE 自动重连
3. **单向流**: 对于服务端推送场景，SSE 更简单
4. **实现简单**: 不需要额外的 WebSocket 服务器

### 10.4 消息格式总结

- **SSE 消息**: `event: <name>\ndata: <json>\n\n`
- **JSON-RPC**: JSON-RPC 2.0 协议格式
- **UI Message Stream**: JSON Event Stream 格式（`0:`, `9:`, `a:`, `d:` 前缀）

---

## 11. 相关文件位置

### 核心实现
- `packages/ai/src/ui/http-chat-transport.ts` - HTTP 聊天传输
- `packages/ai/src/ui/default-chat-transport.ts` - 默认传输实现
- `packages/ai/src/ui/chat.ts` - 聊天核心逻辑
- `packages/mcp/src/tool/mcp-sse-transport.ts` - SSE MCP 传输
- `packages/mcp/src/tool/mcp-http-transport.ts` - HTTP MCP 传输
- `packages/devtools/src/viewer/server.ts` - DevTools SSE 服务器

### 示例代码
- `examples/mcp/src/sse/server.ts` - SSE MCP 服务器示例
- `examples/mcp/src/elicitation/server.ts` - Elicitation 服务器示例

