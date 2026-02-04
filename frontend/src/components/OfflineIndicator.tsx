'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { syncOfflineScansWhenOnline } from '@/lib/offlineSync';
import { createClient } from '@/lib/supabase/client';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOffline(!navigator.onLine);
    const onOnline = async () => {
      setIsOffline(false);
      try {
        const { data: { session } } = await createClient().auth.getSession();
        await syncOfflineScansWhenOnline(session?.access_token);
      } catch {
        // ignore
      }
    };
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      className="fixed bottom-20 left-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-lg dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-200 md:left-1/2 md:right-auto md:w-auto md:-translate-x-1/2"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-5 w-5 shrink-0" />
      <span className="text-sm font-medium">You&apos;re offline. Recent scans are available.</span>
    </div>
  );
}
