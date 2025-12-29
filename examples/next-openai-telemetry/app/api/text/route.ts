import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

export async function POST(req: Request) {
  const { prompt } = await req.json();

  // Get API key from Authorization header or use environment variable
  const authHeader = req.headers.get('Authorization');
  let apiKey = process.env.OPENAI_API_KEY;
  
  if (authHeader) {
    // Support both "Bearer <token>" and direct token format
    if (authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.substring(7);
    } else {
      apiKey = authHeader;
    }
  }

  // Create OpenAI provider with the API key
  const openai = createOpenAI({
    apiKey: apiKey,
    baseURL: process.env.OPENAI_BASE_URL,
  });

  const { text } = await generateText({
    // Use chat API instead of responses API to match your custom endpoint
    // Your API endpoint: https://oneapi.sankuai.com/v1/chat/completions
    model: openai.chat('gpt-4o-mini'),
    maxOutputTokens: 100,
    prompt,
    experimental_telemetry: {
      isEnabled: true,
      functionId: 'example-function-id',
      metadata: { example: 'value' },
    },
  });

  return new Response(JSON.stringify({ text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
