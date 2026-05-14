import { NextRequest } from 'next/server';
import { streamAnalysis } from '@/lib/llm';
import type { AnalyzeRequest } from '@/types';

export async function POST(request: NextRequest) {
  const body: AnalyzeRequest = await request.json();
  const { sector, model, language } = body;

  if (!sector || !model) {
    return new Response(JSON.stringify({ error: 'Sector and model are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Build context from available data
  const context = {
    sector: {
      name: sector,
      changePercent: 0,
      funds: [],
    },
    news: [],
    marketIndices: [],
  };

  try {
    const result = await streamAnalysis(model, context, language);
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('LLM analysis error:', error);
    return new Response(
      JSON.stringify({ error: 'Analysis failed. Please check your API keys.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
