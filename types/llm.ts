import type { MarketIndex } from './market';
import type { Sector } from './sector';

export type LLMModel = 'gpt-4o' | 'claude-sonnet-4-6' | 'claude-opus-4-7' | 'deepseek-chat';

export interface AnalyzeRequest {
  sector: string;
  model: LLMModel;
  language: 'zh' | 'en';
}

export interface AnalyzeContext {
  sector: Pick<Sector, 'name' | 'changePercent'> & {
    funds: { name: string; changePercent: number }[];
  };
  news: { title: string; source: string; url: string }[];
  marketIndices: Pick<MarketIndex, 'name' | 'changePercent'>[];
}
