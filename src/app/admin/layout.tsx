import Link from 'next/link';
import { connection } from 'next/server';
import { Image as ImageIcon, LogOut, Video as VideoIcon } from 'lucide-react';
import '../globals.css';
import { GlobalUploadProvider } from '@/components/GlobalUploadProvider';
import AdminReloadButton from '@/components/AdminReloadButton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { btn } from '@/lib/ui-classes';
import { AdminNav } from './AdminNav';
import { getVideoLibraryStats } from '@/lib/database';
import { cn, formatBytes, formatDuration } from '@/lib/utils';

export const metadata = {
  title: 'Clips Admin',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const stats = getVideoLibraryStats();

  return (
    <GlobalUploadProvider>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-line-soft bg-bg/80 backdrop-blur-xl">
          <div className="mx-auto grid w-full max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:px-6">
            <Link href="/" title="Home" className="col-span-full row-start-1 flex items-baseline justify-self-center gap-1.5 font-display text-xl font-bold tracking-tight text-ink sm:col-span-1 sm:col-start-2">
              sd3xV
            </Link>

            <div className="col-start-1 row-start-2 flex min-w-0 items-center gap-4 sm:col-span-full xl:col-span-1 xl:row-start-1">
              <Link href="/admin" className="shrink-0 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-muted transition-colors hover:text-ink">
                Admin
              </Link>
              <AdminNav />
            </div>

            <dl aria-label="Video library totals" className="col-span-full row-start-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:justify-end xl:gap-x-3 xl:pr-32">
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <dt className="sr-only">Clips</dt>
                <dd className="order-first flex items-baseline gap-2 whitespace-nowrap">
                  <span className="font-semibold tabular-nums text-ink">{stats.count.toLocaleString()} clips</span>
                  <span className="flex items-baseline gap-1.5 text-[0.6875rem] font-normal text-muted">
                    <span role="img" className="inline-flex items-end gap-0.5" title="Images" aria-label={`${stats.images} images`}>
                      ({stats.images} images)
                    </span>
                  </span>
                </dd>
              </div>
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <dt className="sr-only">Storage</dt>
                <dd className="order-first flex items-baseline gap-1.5 whitespace-nowrap">
                  <span className="font-semibold tabular-nums text-ink">{formatBytes(stats.size)} used</span>
                  <span className="text-[0.6875rem] font-normal text-muted">
                    ({formatBytes(stats.saved)} saved)
                  </span>
                </dd>
              </div>
              <div className="flex items-baseline gap-1 whitespace-nowrap">
                <dt>total length</dt>
                <dd className="order-first font-semibold tabular-nums text-ink">{formatDuration(stats.duration)}</dd>
              </div>
            </dl>

            <div className="col-start-2 row-start-2 flex items-center justify-self-end gap-1.5 sm:col-start-3 sm:row-start-1">
              <AdminReloadButton />
              <ThemeToggle />
              <form action="/api/auth/logout" method="post">
                <button type="submit" title="Log out" aria-label="Log out" className={cn(btn('ghost', 'icon-sm'), 'enabled:hover:bg-transparent enabled:hover:text-ink')}>
                  <LogOut size={16} />
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 pb-24 pt-8 sm:px-6">
          {children}
        </main>
      </div>
    </GlobalUploadProvider>
  );
}
