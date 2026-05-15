import type { LLMProvider } from '@/types';

export const LLM_PROVIDERS: LLMProvider[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    webSearch: true,
    requiresApiKey: true,
    baseURL: 'https://api.deepseek.com',
    models: [
      { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '快速轻量模型，适合日常分析' },
      { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '旗舰模型，深度推理能力强' },
    ],
  },
  {
    id: 'glm',
    name: '智谱 GLM',
    webSearch: true,
    requiresApiKey: true,
    baseURL: 'https://open.bigmodel.cn/api/paas/v4/',
    models: [
      { id: 'glm-4-flash', name: 'GLM-4 Flash', description: '免费轻量，适合日常分析' },
      { id: 'glm-4-plus', name: 'GLM-4 Plus', description: '旗舰模型，深度推理' },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    webSearch: true,
    requiresApiKey: false, // uses server env by default
    baseURL: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', description: '多模态旗舰模型' },
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    webSearch: false,
    requiresApiKey: false, // uses server env by default
    baseURL: 'https://api.anthropic.com',
    models: [
      { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', description: '平衡性能与成本' },
      { id: 'claude-opus-4-7', name: 'Claude Opus 4.7', description: '最强推理能力' },
    ],
  },
];

export function getProvider(id: string): LLMProvider | undefined {
  return LLM_PROVIDERS.find((p) => p.id === id);
}

export function getModelOption(providerId: string, modelId: string) {
  const provider = getProvider(providerId);
  return provider?.models.find((m) => m.id === modelId);
}

export const DEFAULT_PROVIDER = 'deepseek';
export const DEFAULT_MODEL = 'deepseek-v4-flash';
