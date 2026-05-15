import { NextRequest } from 'next/server';
import { streamAnalysis } from '@/lib/llm';
import type { AnalyzeRequest } from '@/types';

export async function POST(request: NextRequest) {
  const body: AnalyzeRequest = await request.json();
  const { sector, model, language = 'zh', apiKey } = body;

  if (!sector || !model) {
    return new Response(JSON.stringify({ error: 'Sector and model are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const context = {
    sector: { name: sector, changePercent: 0, funds: [] },
    news: [],
    marketIndices: [],
  };

  try {
    const result = await streamAnalysis({ model, context, language, apiKey });

    // Use fullStream instead of textStream so error events are not silently dropped.
    // Convert both text-delta and error events into plain text chunks.
    const encoder = new TextEncoder();
    const stream = result.fullStream
      .pipeThrough(
        new TransformStream({
          transform(part: { type: string; text?: string; error?: unknown }, controller) {
            if (part.type === 'text-delta' && part.text) {
              controller.enqueue(encoder.encode(part.text));
            } else if (part.type === 'error') {
              const msg = part.error instanceof Error ? part.error.message : String(part.error);
              controller.enqueue(encoder.encode(`\n[错误] ${msg}\n`));
            }
          },
        })
      );

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Analysis failed';
    console.error('LLM analysis error:', message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
