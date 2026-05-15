import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';
import type { LLMModel, AnalyzeContext } from '@/types';
import { buildAnalyzePrompt } from './prompts';

export async function streamAnalysis(
  model: LLMModel,
  context: AnalyzeContext,
  language: 'zh' | 'en' = 'zh'
) {
  const prompt = buildAnalyzePrompt(context, language);

  if (model === 'gpt-4o') {
    const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return streamText({ model: openai('gpt-4o'), prompt });
  }

  if (model === 'deepseek-chat') {
    const deepseek = createOpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: 'https://api.deepseek.com',
    });
    return streamText({ model: deepseek('deepseek-chat'), prompt });
  }

  // claude-sonnet-4-6 or claude-opus-4-7
  const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const modelId = model === 'claude-opus-4-7' ? 'claude-opus-4-7' : 'claude-sonnet-4-6';
  return streamText({ model: anthropic(modelId), prompt });
}
