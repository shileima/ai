import { createOpenAI } from '@ai-sdk/openai';
import { convertToModelMessages, streamText } from 'ai';
import { UIMessage } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  // Extract the `messages` from the body of the request
  const { messages }: { messages: UIMessage[] } = await req.json();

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

  // Convert UI messages to Model messages
  const modelMessages = await convertToModelMessages(messages);

  // Call the language model
  const result = streamText({
    model: openai.chat('gpt-4o-mini'),
    messages: modelMessages,
  });

  // Respond with the stream
  return result.toUIMessageStreamResponse();
}
