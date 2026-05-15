'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LLMSettingsPanel } from '@/components/market/llm-settings-panel';
import { useLLMSettings } from '@/lib/hooks/use-llm-settings';

export function LLMSettingsButton() {
  const [open, setOpen] = useState(false);
  const { settings, updateSettings } = useLLMSettings();

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        title="LLM 模型配置"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
      </Button>
      <LLMSettingsPanel
        open={open}
        onClose={() => setOpen(false)}
        settings={settings}
        onSave={updateSettings}
      />
    </>
  );
}
