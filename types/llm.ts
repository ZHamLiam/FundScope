import type { MarketIndex } from './market';
import type { Sector } from './sector';

// Provider presets
export interface LLMProvider {
  id: string;
  name: string;
  models: LLMModelOption[];
  baseURL: string;
  webSearch: boolean;
  requiresApiKey: boolean;
}

export interface LLMModelOption {
  id: string;
  name: string;
  description?: string;
}

// User-configurable settings (stored client-side)
export interface LLMUserSettings {
  provider: string;
  model: string;
  apiKey: string;
}

// All available model IDs (for API validation)
export type LLMModelId =
  | 'deepseek-v4-flash'
  | 'deepseek-v4-pro'
  | 'glm-4.7-flash'
  | 'glm-4.7'
  | 'gpt-4o'
  | 'claude-sonnet-4-6'
  | 'claude-opus-4-7';

// Legacy type kept for backward compat
export type LLMModel = LLMModelId;

export interface AnalyzeRequest {
  sector: string;
  model: string;
  language: 'zh' | 'en';
  apiKey?: string;
}

export interface AnalyzeContext {
  sector: Pick<Sector, 'name' | 'changePercent'> & {
    funds: { name: string; changePercent: number }[];
  };
  news: { title: string; source: string; url: string }[];
  marketIndices: Pick<MarketIndex, 'name' | 'changePercent'>[];
}
