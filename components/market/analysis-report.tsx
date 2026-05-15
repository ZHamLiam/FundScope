'use client';

import { useCompletion } from '@ai-sdk/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import type { LLMModel } from '@/types';

interface Props {
  sectorId: string;
  sectorName: string;
}

export function AnalysisReport({ sectorId, sectorName }: Props) {
  const [model, setModel] = useState<LLMModel>('gpt-4o');
  const [started, setStarted] = useState(false);

  const { completion, complete, isLoading } = useCompletion({
    api: '/api/llm/analyze',
    body: { sector: sectorName, model, language: 'zh' },
  });

  const handleGenerate = () => {
    setStarted(true);
    complete('');
  };

  if (!started) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>🤖 AI 板块分析报告</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            将对「{sectorName}」板块进行全面分析，包括估值、市场情绪、政策、机构观点和投资建议。
          </p>
          <div className="flex items-center gap-4">
            <Select value={model} onValueChange={(v) => setModel(v as LLMModel)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                <SelectItem value="claude-sonnet-4-6">Claude Sonnet 4.6</SelectItem>
                <SelectItem value="claude-opus-4-7">Claude Opus 4.7</SelectItem>
                <SelectItem value="deepseek-chat">DeepSeek Chat</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleGenerate} size="lg">
              开始分析
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>🤖 {sectorName} 板块分析报告</CardTitle>
        <Select value={model} onValueChange={(v) => setModel(v as LLMModel)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gpt-4o">GPT-4o</SelectItem>
            <SelectItem value="claude-sonnet-4-6">Claude Sonnet 4.6</SelectItem>
            <SelectItem value="claude-opus-4-7">Claude Opus 4.7</SelectItem>
            <SelectItem value="deepseek-chat">DeepSeek Chat</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {isLoading && !completion && <Skeleton className="h-[400px] w-full" />}
        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
          {completion}
        </div>
        {isLoading && completion && (
          <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
        )}
      </CardContent>
    </Card>
  );
}
