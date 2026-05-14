export type LLMModel = 'gpt-4o' | 'claude-sonnet-4-6' | 'claude-opus-4-7';

export interface AnalyzeRequest {
  sector: string;
  model: LLMModel;
  language: 'zh' | 'en';
}

export interface AnalyzeContext {
  sector: {
    name: string;
    changePercent: number;
    funds: { name: string; changePercent: number }[];
  };
  news: { title: string; source: string; url: string }[];
  marketIndices: { name: string; changePercent: number }[];
}
