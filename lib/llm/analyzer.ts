import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { createAnthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';
import type { AnalyzeContext } from '@/types';
import { buildAnalyzePrompt } from './prompts';

interface StreamOptions {
  model: string;
  context: AnalyzeContext;
  language: 'zh' | 'en';
  apiKey?: string;
}

/**
 * Custom fetch wrapper that injects Zhipu's web_search tool
 * into chat completion requests. GLM's built-in web search
 * returns real-time results directly in the response stream.
 *
 * NOTE: init.headers is a Headers object (not a plain object),
 * so it does NOT spread with { ...headers }. We must convert it.
 */
function glmFetchWithWebSearch(apiKey: string): typeof fetch {
  return async (url, init) => {
    const urlStr = typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    const isChatCompletions = urlStr.includes('/chat/completions');

    if (isChatCompletions && init?.body) {
      try {
        const bodyStr = typeof init.body === 'string' ? init.body : '';
        const body = JSON.parse(bodyStr);

        // Inject web_search tool — Zhipu API runs the search server-side
        // and injects results into the model's context automatically
        const webSearchTool = {
          type: 'web_search',
          web_search: {
            enable: true,
          },
        };

        // Merge with any existing tools (don't override standard tools)
        const existingTools = body.tools || [];
        body.tools = [webSearchTool, ...existingTools];

        // Convert Headers to plain object (Headers doesn't spread)
        const plainHeaders: Record<string, string> = {};
        if (init.headers instanceof Headers) {
          init.headers.forEach((v, k) => { plainHeaders[k] = v; });
        } else if (init.headers) {
          Object.assign(plainHeaders, init.headers);
        }

        return fetch(url, {
          ...init,
          body: JSON.stringify(body),
          headers: plainHeaders,
        });
      } catch {
        // If body parsing fails, pass through unchanged
      }
    }

    return fetch(url, init);
  };
}

export async function streamAnalysis(opts: StreamOptions) {
  const { model, context, language, apiKey } = opts;
  const prompt = buildAnalyzePrompt(context, language);

  // DeepSeek models
  if (model === 'deepseek-v4-flash' || model === 'deepseek-v4-pro') {
    const key = apiKey || process.env.DEEPSEEK_API_KEY;
    if (!key) throw new Error('DeepSeek API key is required. Please configure it in settings.');
    const deepseek = createDeepSeek({ apiKey: key });
    return streamText({ model: deepseek(model), prompt });
  }

  // Zhipu GLM models with web search enabled
  if (model === 'glm-4.7-flash' || model === 'glm-4.7') {
    const key = apiKey || process.env.GLM_API_KEY;
    if (!key) throw new Error('GLM API key is required. Please configure it in settings.');
    const glm = createOpenAICompatible({
      name: 'glm',
      apiKey: key,
      baseURL: 'https://open.bigmodel.cn/api/paas/v4/',
      fetch: glmFetchWithWebSearch(key),
    });
    return streamText({ model: glm(model), prompt });
  }

  // OpenAI
  if (model === 'gpt-4o') {
    const key = apiKey || process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OpenAI API key is required');
    const openai = createOpenAI({ apiKey: key });
    return streamText({ model: openai('gpt-4o'), prompt });
  }

  // Anthropic
  if (model === 'claude-sonnet-4-6' || model === 'claude-opus-4-7') {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('Anthropic API key is required');
    const anthropic = createAnthropic({ apiKey: key });
    return streamText({ model: anthropic(model), prompt });
  }

  throw new Error(`Unsupported model: ${model}`);
}
