'use client';

import { useCompletion } from '@ai-sdk/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { LLMSettingsPanel } from '@/components/market/llm-settings-panel';
import { useLLMSettings } from '@/lib/hooks/use-llm-settings';
import { getProvider, getModelOption } from '@/lib/llm/providers';
import { useState, useCallback } from 'react';

interface Props {
  sectorId: string;
  sectorName: string;
}

export function AnalysisReport({ sectorId, sectorName }: Props) {
  const { settings, updateSettings, hydrated } = useLLMSettings();
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const provider = getProvider(settings.provider);
  const modelOption = getModelOption(settings.provider, settings.model);

  const {
    completion,
    complete,
    isLoading,
    error,
    stop,
  } = useCompletion({
    api: '/api/llm/analyze',
    streamProtocol: 'text', // API returns text/plain, not SSE
    onError: (err) => {
      console.error('LLM completion error:', err);
    },
  });

  const handleGenerate = useCallback(() => {
    setStarted(true);
    complete('分析', {
      body: {
        sector: sectorName,
        model: settings.model,
        language: 'zh',
        apiKey: settings.apiKey || undefined,
      },
    });
  }, [complete, sectorName, settings.model, settings.apiKey]);

  const handleRetry = useCallback(() => {
    complete('分析', {
      body: {
        sector: sectorName,
        model: settings.model,
        language: 'zh',
        apiKey: settings.apiKey || undefined,
      },
    });
  }, [complete, sectorName, settings.model, settings.apiKey]);

  const providerLabel = provider?.name ?? settings.provider;
  const modelLabel = modelOption?.name ?? settings.model;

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

          {hydrated && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>当前模型:</span>
              <span className="font-medium text-foreground">{modelLabel}</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{providerLabel}</span>
            </div>
          )}

          <div className="flex items-center gap-4">
            <Button onClick={handleGenerate} size="lg">
              开始分析
            </Button>
            <Button variant="outline" size="lg" onClick={() => setSettingsOpen(true)}>
              ⚙️ 更换模型
            </Button>
          </div>
        </CardContent>

        <LLMSettingsPanel
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={settings}
          onSave={updateSettings}
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
        <CardTitle>🤖 {sectorName} 板块分析报告</CardTitle>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{modelLabel}</span>
          <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)}>
            ⚙️
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Error banner */}
        {error && (
          <div className="p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-red-500 text-lg">⚠️</span>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium text-red-700 dark:text-red-400">
                  分析生成失败
                </p>
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error.message.includes('API key')
                    ? 'API Key 无效或未配置，请检查设置中的 API Key 是否正确。'
                    : error.message.includes('fetch')
                      ? '网络连接失败，请检查网络后重试。'
                      : error.message}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleRetry}>
                🔄 重试
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
                ⚙️ 检查 API 设置
              </Button>
            </div>
          </div>
        )}

        {/* Loading state */}
        {isLoading && !completion && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                </span>
                正在生成分析报告...
              </div>
              <Badge variant="secondary" className="text-xs">{modelLabel}</Badge>
            </div>
            <Skeleton className="h-[400px] w-full" />
          </div>
        )}

        {/* Completion text */}
        {completion && (
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
            {completion}
          </div>
        )}

        {/* Streaming indicator */}
        {isLoading && completion && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-block w-1.5 h-4 bg-primary animate-pulse rounded-sm" />
            生成中...
            <Button variant="ghost" size="sm" onClick={stop} className="text-xs">
              停止
            </Button>
          </div>
        )}

        {/* Completed indicator */}
        {!isLoading && completion && !error && (
          <div className="flex items-center gap-4 pt-2 border-t text-xs text-muted-foreground">
            <span>✅ 分析完成</span>
            <span>模型: {modelLabel}</span>
            <Button variant="ghost" size="sm" onClick={handleRetry}>
              🔄 重新生成
            </Button>
          </div>
        )}
      </CardContent>

      <LLMSettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
      />
    </Card>
  );
}
