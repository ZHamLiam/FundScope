import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
      <p className="text-xl mt-4">页面未找到</p>
      <Link href="/" className={buttonVariants({ className: 'mt-6' })}>
        返回首页
      </Link>
    </div>
  );
}
