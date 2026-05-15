'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { LLM_PROVIDERS, getProvider } from '@/lib/llm/providers';
import type { LLMUserSettings } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  settings: LLMUserSettings;
  onSave: (settings: LLMUserSettings) => void;
}

export function LLMSettingsPanel({ open, onClose, settings, onSave }: Props) {
  const [provider, setProvider] = useState(settings.provider);
  const [model, setModel] = useState(settings.model);
  const [apiKey, setApiKey] = useState(settings.apiKey);

  const currentProvider = getProvider(provider);
  const models = currentProvider?.models || [];

  // Reset model when provider changes
  const handleProviderChange = (p: string) => {
    setProvider(p);
    const prov = getProvider(p);
    if (prov && !prov.models.find((m) => m.id === model)) {
      setModel(prov.models[0].id);
    }
  };

  const handleSave = () => {
    onSave({ provider, model, apiKey: apiKey.trim() });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>⚙️ LLM 模型配置</DialogTitle>
          <DialogDescription>
            配置你的 API Key 和模型偏好，设置将保存在本地浏览器中
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Provider selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">供应商</label>
            <div className="grid grid-cols-2 gap-2">
              {LLM_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleProviderChange(p.id)}
                  className={`p-3 rounded-lg border text-center text-sm transition-colors ${
                    provider === p.id
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="flex justify-center gap-1 mt-1">
                    {p.webSearch && (
                      <Badge variant="outline" className="text-[10px] px-1 py-0">联网</Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Model selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">模型</label>
            <div className="space-y-2">
              {models.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModel(m.id)}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    model === m.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  <div className="font-medium text-sm">{m.name}</div>
                  {m.description && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {m.description}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              API Key
              {!currentProvider?.requiresApiKey && (
                <span className="text-muted-foreground ml-1">(可选，留空使用系统默认)</span>
              )}
            </label>
            <Input
              type="password"
              placeholder={currentProvider?.requiresApiKey ? '请输入你的 API Key' : '可选，输入以使用自己的 Key'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            {provider === 'deepseek' && (
              <p className="text-xs text-muted-foreground">
                前往 <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="underline">platform.deepseek.com</a> 获取 API Key
              </p>
            )}
            {provider === 'glm' && (
              <p className="text-xs text-muted-foreground">
                前往 <a href="https://open.bigmodel.cn/usercenter/apikeys" target="_blank" rel="noreferrer" className="underline">open.bigmodel.cn</a> 获取 API Key
              </p>
            )}
            {provider === 'openai' && (
              <p className="text-xs text-muted-foreground">
                前往 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="underline">platform.openai.com</a> 获取 API Key
              </p>
            )}
            {provider === 'anthropic' && (
              <p className="text-xs text-muted-foreground">
                前往 <a href="https://console.anthropic.com/" target="_blank" rel="noreferrer" className="underline">console.anthropic.com</a> 获取 API Key
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存配置
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
