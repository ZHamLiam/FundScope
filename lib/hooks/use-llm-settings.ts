'use client';

import { useState, useEffect, useCallback } from 'react';
import type { LLMUserSettings } from '@/types';
import { DEFAULT_PROVIDER, DEFAULT_MODEL } from '@/lib/llm/providers';

const STORAGE_KEY = 'fundscope-llm-settings';

const DEFAULTS: LLMUserSettings = {
  provider: DEFAULT_PROVIDER,
  model: DEFAULT_MODEL,
  apiKey: '',
};

function loadFromStorage(): LLMUserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        provider: parsed.provider || DEFAULT_PROVIDER,
        model: parsed.model || DEFAULT_MODEL,
        apiKey: parsed.apiKey || '',
      };
    }
  } catch { /* corrupted data, use defaults */ }
  return DEFAULTS;
}

function saveToStorage(settings: LLMUserSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch { /* quota exceeded, silently ignore */ }
}

export function useLLMSettings() {
  // Always start with defaults — never read localStorage during SSR/hydration
  const [settings, setSettings] = useState<LLMUserSettings>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);

  // Load saved settings only after mount (client-side only)
  useEffect(() => {
    setSettings(loadFromStorage());
    setHydrated(true);
  }, []);

  const updateSettings = useCallback((patch: Partial<LLMUserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveToStorage(next);
      return next;
    });
  }, []);

  return { settings, updateSettings, hydrated };
}
