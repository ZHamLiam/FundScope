'use client';

import { Button } from '@/components/ui/button';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-4xl font-bold">出错了</h1>
      <p className="text-muted-foreground mt-2">{error.message ?? '发生未知错误'}</p>
      <Button onClick={reset} className="mt-4">重试</Button>
    </div>
  );
}
