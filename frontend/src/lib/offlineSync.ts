/**
 * When back online, optionally sync unsynced scans to the backend.
 * Backend would need a POST /scans/sync endpoint accepting batch of scans.
 * For now we just mark them as synced after a short delay (or call your sync API).
 */
import { getUnsyncedScans, markScanSynced } from './offline';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function syncOfflineScansWhenOnline(accessToken?: string) {
  const unsynced = await getUnsyncedScans();
  if (unsynced.length === 0) return;
  for (const scan of unsynced) {
    try {
      const res = await fetch(`${API_BASE}/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: JSON.stringify({
          ingredients: scan.ingredients,
          product_name: scan.product_name,
        }),
      });
      if (res.ok) await markScanSynced(scan.id);
    } catch {
      // Keep as unsynced for next time
    }
  }
}
