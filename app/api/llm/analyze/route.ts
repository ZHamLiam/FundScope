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
    return result.toTextStreamResponse();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Analysis failed';
    console.error('LLM analysis error:', message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
