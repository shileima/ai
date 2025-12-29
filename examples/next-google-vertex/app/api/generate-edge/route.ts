export const runtime = 'edge';

import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

export async function GET(req: Request) {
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
    model: openai('gpt-4o-mini'),
    prompt: 'tell me a story',
  });
  return Response.json({ message: text });
}
