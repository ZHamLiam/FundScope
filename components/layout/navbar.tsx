import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { LLMSettingsButton } from './llm-settings-button';
import { cn } from '@/lib/utils';

const navLinkClass = cn(
  'inline-flex items-center justify-center rounded-lg px-2.5 h-8 text-sm font-medium',
  'hover:bg-muted hover:text-foreground transition-colors'
);

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            🌐 FundScope
          </Link>
          <nav className="hidden sm:flex items-center gap-4">
            <Link href="/" className={navLinkClass}>
              首页
            </Link>
            <Link href="/sectors" className={navLinkClass}>
              板块分析
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-1">
          <LLMSettingsButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
