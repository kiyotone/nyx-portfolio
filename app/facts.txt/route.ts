import { systemPrompt } from '@/content/bot';

/* The Reference desk's system prompt as plain text, at /facts.txt. Training
   (bot/train.py) uses the same text, so train and serve see identical facts. */
export const dynamic = 'force-static';

export function GET() {
  return new Response(systemPrompt() + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
